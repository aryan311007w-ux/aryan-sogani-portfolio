import "server-only";

import { safeFetchJson } from "@/lib/stats/http";
import {
  normalizeGfgResponses,
  type NormalizedGfgResult,
} from "@/lib/stats/normalizers/geeksforgeeks";

const GFG_PROFILE_API_URL =
  "https://authapi.geeksforgeeks.org/api-get/user-profile-info/";
const GFG_SUBMISSIONS_API_URL =
  "https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/";

export interface FetchGfgOptions {
  handle: string;
  profileUrl: string;
  fetchImpl?: typeof fetch;
  now?: Date;
  timeoutMs?: number;
}

export async function fetchLiveGfgStats(
  options: FetchGfgOptions
): Promise<NormalizedGfgResult> {
  const now = options.now ?? new Date();
  const fetchedAtIso = now.toISOString();
  const timeoutMs = options.timeoutMs ?? 5000;

  const profileRes = await safeFetchJson({
    url: `${GFG_PROFILE_API_URL}?handle=${encodeURIComponent(options.handle)}`,
    method: "GET",
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 (compatible; DeveloperHQ/1.0)",
    },
    timeoutMs,
    fetchImpl: options.fetchImpl,
  });

  // Submissions endpoint gives difficulty breakdown and solve timestamps, kept isolated & best-effort.
  let submissionsPayload: unknown = null;
  try {
    const subsRes = await safeFetchJson({
      url: GFG_SUBMISSIONS_API_URL,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; DeveloperHQ/1.0)",
      },
      body: JSON.stringify({
        handle: options.handle,
        requestType: "",
        year: "",
        month: "",
      }),
      timeoutMs,
      fetchImpl: options.fetchImpl,
    });
    submissionsPayload = subsRes.data;
  } catch {
    submissionsPayload = null;
  }

  return normalizeGfgResponses({
    handle: options.handle,
    profileUrl: options.profileUrl,
    profilePayload: profileRes.data,
    submissionsPayload,
    fetchedAtIso,
  });
}
