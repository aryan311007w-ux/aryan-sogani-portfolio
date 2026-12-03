import "server-only";

import { getCurrentKolkataDateAndYear } from "@/lib/activity";
import { safeFetchJson } from "@/lib/stats/http";
import {
  normalizeLeetCodeResponse,
  type NormalizedLeetCodeResult,
} from "@/lib/stats/normalizers/leetcode";

const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql/";

const LEETCODE_PROFILE_AND_CALENDAR_QUERY = `
  query developerHqLeetCodeProfile($username: String!, $year: Int) {
    matchedUser(username: $username) {
      username
      profile {
        ranking
        reputation
      }
      submitStats {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      userCalendar(year: $year) {
        activeYears
        streak
        totalActiveDays
        submissionCalendar
      }
    }
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      totalParticipants
      topPercentage
    }
  }
`;

const LEETCODE_YEAR_CALENDAR_QUERY = `
  query developerHqLeetCodeCalendar($username: String!, $year: Int!) {
    matchedUser(username: $username) {
      username
      userCalendar(year: $year) {
        submissionCalendar
      }
    }
  }
`;

export interface FetchLeetCodeOptions {
  handle: string;
  profileUrl: string;
  fetchImpl?: typeof fetch;
  now?: Date;
  timeoutMs?: number;
}

export async function fetchLiveLeetCodeStats(
  options: FetchLeetCodeOptions
): Promise<NormalizedLeetCodeResult> {
  const now = options.now ?? new Date();
  const { year: currentYear } = getCurrentKolkataDateAndYear(now);
  const fetchedAtIso = now.toISOString();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    Referer: options.profileUrl,
    Origin: "https://leetcode.com",
    "User-Agent": "Mozilla/5.0 (compatible; DeveloperHQ/1.0)",
  };

  const primaryRes = await safeFetchJson({
    url: LEETCODE_GRAPHQL_URL,
    method: "POST",
    headers,
    body: JSON.stringify({
      query: LEETCODE_PROFILE_AND_CALENDAR_QUERY,
      variables: {
        username: options.handle,
        year: currentYear,
      },
    }),
    timeoutMs: options.timeoutMs ?? 6000,
    fetchImpl: options.fetchImpl,
  });

  const primaryNormalized = normalizeLeetCodeResponse({
    handle: options.handle,
    profileUrl: options.profileUrl,
    primaryPayload: primaryRes.data,
    fetchedAtIso,
  });

  const previousYear = currentYear - 1;
  if (!primaryNormalized.activeYears.includes(previousYear)) {
    return primaryNormalized;
  }

  // Merge prior calendar year best-effort so rolling 365-day window spans year boundary cleanly.
  try {
    const prevYearRes = await safeFetchJson({
      url: LEETCODE_GRAPHQL_URL,
      method: "POST",
      headers,
      body: JSON.stringify({
        query: LEETCODE_YEAR_CALENDAR_QUERY,
        variables: {
          username: options.handle,
          year: previousYear,
        },
      }),
      timeoutMs: options.timeoutMs ?? 5000,
      fetchImpl: options.fetchImpl,
    });

    return normalizeLeetCodeResponse({
      handle: options.handle,
      profileUrl: options.profileUrl,
      primaryPayload: primaryRes.data,
      additionalCalendarPayloads: [prevYearRes.data],
      fetchedAtIso,
    });
  } catch {
    return primaryNormalized;
  }
}
