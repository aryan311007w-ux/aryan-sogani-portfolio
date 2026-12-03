import { z } from "zod";
import {
  formatShortHumanDate,
  isoTimestampToKolkataDateKey,
  NormalizedPlatformStatsRecordSchema,
  PLATFORM_METRIC_CONFIG,
  PLATFORM_STATS_PROVIDERS,
  PlatformActivityDayListSchema,
  unixSecondsToKolkataDateKey,
  type NormalizedPlatformStatsRecord,
  type PlatformActivityDay,
} from "@/lib/activity";

export const CodeforcesUserInfoObjectSchema = z.object({
  handle: z.string().min(1),
  rating: z.number().int().optional(),
  maxRating: z.number().int().optional(),
  rank: z.string().optional(),
  maxRank: z.string().optional(),
  registrationTimeSeconds: z.number().int().nonnegative().optional(),
  lastOnlineTimeSeconds: z.number().int().nonnegative().optional(),
});

export const CodeforcesUserInfoResponseSchema = z.object({
  status: z.enum(["OK", "FAILED"]),
  comment: z.string().optional(),
  result: z.array(CodeforcesUserInfoObjectSchema).optional(),
});

export const CodeforcesRatingChangeSchema = z.object({
  contestId: z.number().int(),
  contestName: z.string(),
  rank: z.number().int().nonnegative(),
  ratingUpdateTimeSeconds: z.number().int().nonnegative(),
  oldRating: z.number().int(),
  newRating: z.number().int(),
});

export const CodeforcesUserRatingResponseSchema = z.object({
  status: z.enum(["OK", "FAILED"]),
  comment: z.string().optional(),
  result: z.array(CodeforcesRatingChangeSchema).optional(),
});

export const CodeforcesSubmissionSchema = z.object({
  id: z.number().int().nonnegative(),
  contestId: z.number().int().optional(),
  creationTimeSeconds: z.number().int().nonnegative(),
  verdict: z.string().optional(),
  problem: z
    .object({
      contestId: z.number().int().optional(),
      problemsetName: z.string().optional(),
      index: z.string().optional(),
      name: z.string().optional(),
      rating: z.number().int().optional(),
    })
    .optional(),
});

export const CodeforcesUserStatusResponseSchema = z.object({
  status: z.enum(["OK", "FAILED"]),
  comment: z.string().optional(),
  result: z.array(CodeforcesSubmissionSchema).optional(),
});

export type CodeforcesSubmission = z.infer<typeof CodeforcesSubmissionSchema>;
export type CodeforcesRatingChange = z.infer<
  typeof CodeforcesRatingChangeSchema
>;

export function buildStableCodeforcesProblemKey(
  sub: CodeforcesSubmission
): string | null {
  const problem = sub.problem;
  if (!problem || !problem.index) {
    return null;
  }
  const index = problem.index.trim();
  if (!index) return null;

  const contestRef = problem.contestId ?? sub.contestId;
  if (typeof contestRef === "number") {
    return `cf:${contestRef}:${index}`;
  }
  if (problem.problemsetName) {
    return `cf-ps:${problem.problemsetName.trim()}:${index}`;
  }
  if (problem.name) {
    return `cf-name:${problem.name.trim()}:${index}`;
  }
  return null;
}

export interface NormalizedCodeforcesResult {
  stats: NormalizedPlatformStatsRecord;
  dailyActivityDays: PlatformActivityDay[];
  ratingHistory: CodeforcesRatingChange[];
  cursorState: {
    newestSubmissionId: number | null;
    oldestSubmissionId: number | null;
    totalSubmissionsProcessed: number;
    isCompleteHistory: boolean;
    solvedProblemKeys: string[];
  };
}

export function normalizeCodeforcesResponses(input: {
  handle: string;
  profileUrl: string;
  userInfoPayload: unknown;
  userRatingPayload: unknown;
  submissions: readonly CodeforcesSubmission[];
  priorSolvedProblemKeys?: readonly string[];
  isCompleteHistory: boolean;
  fetchedAtIso: string;
}): NormalizedCodeforcesResult {
  const infoParsed = CodeforcesUserInfoResponseSchema.parse(
    input.userInfoPayload
  );
  if (infoParsed.status !== "OK" || !infoParsed.result?.[0]) {
    throw new Error(
      `Codeforces user.info failed: ${infoParsed.comment ?? "missing user"}`
    );
  }
  const user = infoParsed.result[0];

  const ratingParsed = CodeforcesUserRatingResponseSchema.parse(
    input.userRatingPayload
  );
  if (ratingParsed.status !== "OK") {
    throw new Error(
      `Codeforces user.rating failed: ${ratingParsed.comment ?? "API FAILED"}`
    );
  }
  const ratingHistory = ratingParsed.result ?? [];

  // Guard against account-creation lower bound
  const accountCreatedDateKey =
    typeof user.registrationTimeSeconds === "number"
      ? unixSecondsToKolkataDateKey(user.registrationTimeSeconds)
      : null;

  const seenSubmissionIds = new Set<number>();
  const solvedProblemKeys = new Set<string>(input.priorSolvedProblemKeys ?? []);
  const dailySubmissionCount = new Map<string, number>();

  let newestSubmissionId: number | null = null;
  let oldestSubmissionId: number | null = null;
  let totalSubmissionsProcessed = 0;

  for (const sub of input.submissions) {
    if (seenSubmissionIds.has(sub.id)) {
      continue;
    }
    seenSubmissionIds.add(sub.id);
    totalSubmissionsProcessed += 1;

    if (newestSubmissionId === null || sub.id > newestSubmissionId) {
      newestSubmissionId = sub.id;
    }
    if (oldestSubmissionId === null || sub.id < oldestSubmissionId) {
      oldestSubmissionId = sub.id;
    }

    const dateKey = unixSecondsToKolkataDateKey(sub.creationTimeSeconds);
    if (!accountCreatedDateKey || dateKey >= accountCreatedDateKey) {
      dailySubmissionCount.set(
        dateKey,
        (dailySubmissionCount.get(dateKey) ?? 0) + 1
      );
    }

    if (sub.verdict === "OK") {
      const problemKey = buildStableCodeforcesProblemKey(sub);
      if (problemKey) {
        solvedProblemKeys.add(problemKey);
      }
    }
  }

  const solvedCount = solvedProblemKeys.size;
  const snapshotDate = isoTimestampToKolkataDateKey(input.fetchedAtIso);
  const config = PLATFORM_METRIC_CONFIG.codeforces;
  const policy = PLATFORM_STATS_PROVIDERS.codeforces.cachePolicy;

  const currentRating = user.rating ?? null;
  const rankDisplay = user.rank ?? null;

  const dailyActivityDays = PlatformActivityDayListSchema.parse(
    Array.from(dailySubmissionCount.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({
        date,
        platform: "codeforces",
        value,
        metricKind: "codeforces-submissions",
        source: "live",
        fetchedAt: input.fetchedAtIso,
        available: true,
      }))
  );

  const qualifier = input.isCompleteHistory ? "exact" : "at-least";
  const solvedDisplayValue = input.isCompleteHistory
    ? String(solvedCount)
    : `${solvedCount}+`;

  const stats = NormalizedPlatformStatsRecordSchema.parse({
    platform: "codeforces",
    platformName: config.displayName,
    handle: user.handle,
    profileUrl: input.profileUrl,
    dataState: "fresh",
    solvedCount,
    solvedDisplayValue,
    qualifier,
    countingRule: config.countingRule,
    dailyMetricKind: config.metricKind,
    dailyMetricLabel: config.metricLabel,
    updatedAt: input.fetchedAtIso,
    snapshotDate,
    lastKnownGoodAt: input.fetchedAtIso,
    cacheStatus: "miss",
    cachePolicy: policy,
    sourceNote: `Live official Codeforces API synced on ${formatShortHumanDate(snapshotDate)} (${input.isCompleteHistory ? "complete lifetime submission history" : `partial paginated scan: ${totalSubmissionsProcessed} submissions`} · ${ratingHistory.length} rated contest(s)).`,
    errorMessage: null,
    secondaryMetric:
      currentRating !== null
        ? {
            label: rankDisplay ? `Rating (${rankDisplay})` : "Rating",
            displayValue: String(currentRating),
            numericValue: currentRating,
          }
        : undefined,
    historyCompleteness: input.isCompleteHistory ? "complete" : "partial",
    statsExtra: {
      rating: currentRating,
      maxRating: user.maxRating ?? null,
      rank: rankDisplay,
      maxRank: user.maxRank ?? null,
      contestsAttended: ratingHistory.length,
    },
  });

  return {
    stats,
    dailyActivityDays,
    ratingHistory,
    cursorState: {
      newestSubmissionId,
      oldestSubmissionId,
      totalSubmissionsProcessed,
      isCompleteHistory: input.isCompleteHistory,
      solvedProblemKeys: Array.from(solvedProblemKeys).sort(),
    },
  };
}
