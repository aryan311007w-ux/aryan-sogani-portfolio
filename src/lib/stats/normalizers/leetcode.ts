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

export const LeetCodeDifficultyStatSchema = z.object({
  difficulty: z.string().min(1),
  count: z.number().int().nonnegative(),
  submissions: z.number().int().nonnegative(),
});

export const LeetCodeUserCalendarSchema = z.object({
  activeYears: z.array(z.number().int()).optional().default([]),
  streak: z.number().int().nonnegative().nullable().optional(),
  totalActiveDays: z.number().int().nonnegative().nullable().optional(),
  submissionCalendar: z.string().nullable().optional(),
});

export const LeetCodeContestRankingSchema = z.object({
  attendedContestsCount: z.number().int().nonnegative().optional(),
  rating: z.number().nullable().optional(),
  globalRanking: z.number().int().nonnegative().nullable().optional(),
  totalParticipants: z.number().int().nonnegative().nullable().optional(),
  topPercentage: z.number().nullable().optional(),
});

export const LeetCodeGraphQLResponseSchema = z.object({
  errors: z
    .array(z.object({ message: z.string().optional() }))
    .optional(),
  data: z
    .object({
      matchedUser: z
        .object({
          username: z.string().min(1),
          profile: z
            .object({
              ranking: z.number().int().nonnegative().nullable().optional(),
              reputation: z.number().int().nullable().optional(),
            })
            .nullable()
            .optional(),
          submitStats: z
            .object({
              acSubmissionNum: z.array(LeetCodeDifficultyStatSchema).min(1),
            })
            .nullable()
            .optional(),
          userCalendar: LeetCodeUserCalendarSchema.nullable().optional(),
        })
        .nullable()
        .optional(),
      userContestRanking: LeetCodeContestRankingSchema.nullable().optional(),
    })
    .nullable()
    .optional(),
});

const CalendarRecordSchema = z.record(
  z.string(),
  z.number().int().nonnegative()
);

export interface NormalizedLeetCodeResult {
  stats: NormalizedPlatformStatsRecord;
  dailyActivityDays: PlatformActivityDay[];
  activeYears: number[];
}

export function normalizeLeetCodeResponse(input: {
  handle: string;
  profileUrl: string;
  primaryPayload: unknown;
  additionalCalendarPayloads?: readonly unknown[];
  fetchedAtIso: string;
}): NormalizedLeetCodeResult {
  const parsed = LeetCodeGraphQLResponseSchema.parse(input.primaryPayload);

  if (parsed.errors && parsed.errors.length > 0) {
    const firstMsg = parsed.errors[0]?.message ?? "Unknown GraphQL error";
    throw new Error(`LeetCode GraphQL error: ${firstMsg}`);
  }

  const matchedUser = parsed.data?.matchedUser;
  if (!matchedUser) {
    throw new Error(
      `LeetCode account "${input.handle}" was not found or matchedUser is null.`
    );
  }

  const acStats = matchedUser.submitStats?.acSubmissionNum;
  if (!acStats || acStats.length === 0) {
    throw new Error("LeetCode accepted submission statistics missing.");
  }

  const allStat = acStats.find((s) => s.difficulty.toLowerCase() === "all");
  if (!allStat) {
    throw new Error('LeetCode accepted stats missing "All" difficulty row.');
  }

  const easyCount =
    acStats.find((s) => s.difficulty.toLowerCase() === "easy")?.count ?? null;
  const mediumCount =
    acStats.find((s) => s.difficulty.toLowerCase() === "medium")?.count ??
    null;
  const hardCount =
    acStats.find((s) => s.difficulty.toLowerCase() === "hard")?.count ?? null;

  const calendarCountByDate = new Map<string, number>();
  const calendarStrings: string[] = [];

  if (matchedUser.userCalendar?.submissionCalendar) {
    calendarStrings.push(matchedUser.userCalendar.submissionCalendar);
  }

  for (const extraRaw of input.additionalCalendarPayloads ?? []) {
    const extraParsed = LeetCodeGraphQLResponseSchema.safeParse(extraRaw);
    const extraCalStr =
      extraParsed.success
        ? extraParsed.data.data?.matchedUser?.userCalendar?.submissionCalendar
        : null;
    if (extraCalStr) {
      calendarStrings.push(extraCalStr);
    }
  }

  // Track unique epoch seconds to avoid double-counting overlap if consecutive year requests return identical keys.
  const seenEpochSeconds = new Set<number>();

  for (const rawCal of calendarStrings) {
    let rawObj: unknown;
    try {
      rawObj = JSON.parse(rawCal);
    } catch {
      throw new Error("LeetCode submissionCalendar string is not valid JSON.");
    }
    const calMap = CalendarRecordSchema.parse(rawObj);
    for (const [epochStr, count] of Object.entries(calMap)) {
      const epochSec = Number(epochStr);
      if (!Number.isFinite(epochSec) || epochSec < 0 || seenEpochSeconds.has(epochSec)) {
        continue;
      }
      seenEpochSeconds.add(epochSec);
      const dateKey = unixSecondsToKolkataDateKey(epochSec);
      calendarCountByDate.set(
        dateKey,
        (calendarCountByDate.get(dateKey) ?? 0) + count
      );
    }
  }

  const dailyActivityDays: PlatformActivityDay[] = PlatformActivityDayListSchema.parse(
    Array.from(calendarCountByDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({
        date,
        platform: "leetcode",
        value,
        metricKind: "leetcode-submissions",
        source: "live",
        fetchedAt: input.fetchedAtIso,
        available: true,
      }))
  );

  const contest = parsed.data?.userContestRanking ?? null;
  const contestRating =
    contest?.rating !== undefined && contest.rating !== null
      ? Math.round(contest.rating)
      : null;

  const snapshotDate = isoTimestampToKolkataDateKey(input.fetchedAtIso);
  const config = PLATFORM_METRIC_CONFIG.leetcode;
  const policy = PLATFORM_STATS_PROVIDERS.leetcode.cachePolicy;

  const stats = NormalizedPlatformStatsRecordSchema.parse({
    platform: "leetcode",
    platformName: config.displayName,
    handle: matchedUser.username,
    profileUrl: input.profileUrl,
    dataState: "fresh",
    solvedCount: allStat.count,
    solvedDisplayValue: String(allStat.count),
    qualifier: "exact",
    countingRule: config.countingRule,
    dailyMetricKind: config.metricKind,
    dailyMetricLabel: config.metricLabel,
    updatedAt: input.fetchedAtIso,
    snapshotDate,
    lastKnownGoodAt: input.fetchedAtIso,
    cacheStatus: "miss",
    cachePolicy: policy,
    sourceNote: `Live public GraphQL stats synced on ${formatShortHumanDate(snapshotDate)} (Easy ${easyCount ?? 0} · Medium ${mediumCount ?? 0} · Hard ${hardCount ?? 0}). Daily calendar shows total submissions, not unique solves.`,
    errorMessage: null,
    secondaryMetric:
      contestRating !== null
        ? {
            label: "Contest Rating",
            displayValue: String(contestRating),
            numericValue: contestRating,
          }
        : undefined,
    difficultyBreakdown: {
      easy: easyCount,
      medium: mediumCount,
      hard: hardCount,
    },
    historyCompleteness: "complete",
    statsExtra: {
      rating: contestRating,
      contestsAttended: contest?.attendedContestsCount ?? null,
      totalActiveDays: matchedUser.userCalendar?.totalActiveDays ?? null,
      streak: matchedUser.userCalendar?.streak ?? null,
    },
  });

  return {
    stats,
    dailyActivityDays,
    activeYears: matchedUser.userCalendar?.activeYears ?? [],
  };
}
