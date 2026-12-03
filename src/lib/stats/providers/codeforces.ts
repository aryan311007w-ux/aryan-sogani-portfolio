import "server-only";

import { safeFetchJson } from "@/lib/stats/http";
import {
  CodeforcesUserStatusResponseSchema,
  normalizeCodeforcesResponses,
  type CodeforcesSubmission,
  type NormalizedCodeforcesResult,
} from "@/lib/stats/normalizers/codeforces";

const CODEFORCES_API_BASE = "https://codeforces.com/api";
const DEFAULT_MIN_INTERVAL_MS = 2050; // Respects Codeforces documented max 1 req per 2 seconds.

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class CodeforcesSerializedQueue {
  private lastCallEndedAt = 0;
  private tail: Promise<void> = Promise.resolve();

  enqueue<T>(
    task: () => Promise<T>,
    minIntervalMs: number = DEFAULT_MIN_INTERVAL_MS
  ): Promise<T> {
    const run = this.tail.then(async () => {
      const elapsed = Date.now() - this.lastCallEndedAt;
      if (this.lastCallEndedAt > 0 && elapsed < minIntervalMs) {
        await delay(minIntervalMs - elapsed);
      }
      try {
        return await task();
      } finally {
        this.lastCallEndedAt = Date.now();
      }
    });

    this.tail = run.then(
      () => undefined,
      () => undefined
    );

    return run;
  }
}

export const globalCodeforcesQueue = new CodeforcesSerializedQueue();

export interface FetchCodeforcesOptions {
  handle: string;
  profileUrl: string;
  pageSize?: number;
  maxPages?: number;
  minRequestIntervalMs?: number;
  queue?: CodeforcesSerializedQueue;
  priorCursorState?: {
    newestSubmissionId: number | null;
    solvedProblemKeys: string[];
    isCompleteHistory: boolean;
  };
  fetchImpl?: typeof fetch;
  now?: Date;
  timeoutMs?: number;
}

export async function fetchLiveCodeforcesStats(
  options: FetchCodeforcesOptions
): Promise<NormalizedCodeforcesResult> {
  const now = options.now ?? new Date();
  const fetchedAtIso = now.toISOString();
  const pageSize = Math.min(500, Math.max(20, options.pageSize ?? 200));
  const maxPages = Math.min(20, Math.max(1, options.maxPages ?? 4));
  const minInterval =
    options.minRequestIntervalMs ?? DEFAULT_MIN_INTERVAL_MS;
  const queue = options.queue ?? globalCodeforcesQueue;
  const timeoutMs = options.timeoutMs ?? 6000;

  const scheduleGet = <T>(endpointPath: string) =>
    queue.enqueue(
      () =>
        safeFetchJson<T>({
          url: `${CODEFORCES_API_BASE}${endpointPath}`,
          method: "GET",
          headers: {
            Accept: "application/json",
            "User-Agent": "developer-hq-stats-client",
          },
          timeoutMs,
          fetchImpl: options.fetchImpl,
        }),
      minInterval
    );

  const infoRes = await scheduleGet(
    `/user.info?handles=${encodeURIComponent(options.handle)}`
  );

  const ratingRes = await scheduleGet(
    `/user.rating?handle=${encodeURIComponent(options.handle)}`
  );

  const collectedSubmissions: CodeforcesSubmission[] = [];
  let isCompleteHistory = false;
  let fromIndex = 1;

  for (let page = 0; page < maxPages; page += 1) {
    const statusRes = await scheduleGet(
      `/user.status?handle=${encodeURIComponent(options.handle)}&from=${fromIndex}&count=${pageSize}`
    );

    const parsedPage = CodeforcesUserStatusResponseSchema.parse(statusRes.data);
    if (parsedPage.status !== "OK") {
      throw new Error(
        `Codeforces user.status failed: ${parsedPage.comment ?? "API FAILED"}`
      );
    }

    const batch = parsedPage.result ?? [];
    let reachedPriorCursor = false;

    for (const sub of batch) {
      if (
        options.priorCursorState?.isCompleteHistory &&
        options.priorCursorState.newestSubmissionId !== null &&
        sub.id <= options.priorCursorState.newestSubmissionId
      ) {
        reachedPriorCursor = true;
        break;
      }
      collectedSubmissions.push(sub);
    }

    if (reachedPriorCursor && options.priorCursorState?.isCompleteHistory) {
      isCompleteHistory = true;
      break;
    }

    if (batch.length < pageSize) {
      isCompleteHistory = true;
      break;
    }

    fromIndex += batch.length;
  }

  return normalizeCodeforcesResponses({
    handle: options.handle,
    profileUrl: options.profileUrl,
    userInfoPayload: infoRes.data,
    userRatingPayload: ratingRes.data,
    submissions: collectedSubmissions,
    priorSolvedProblemKeys: options.priorCursorState?.solvedProblemKeys,
    isCompleteHistory,
    fetchedAtIso,
  });
}
