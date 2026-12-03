import { z } from "zod";
import {
  formatShortHumanDate,
  isoTimestampToKolkataDateKey,
  NormalizedPlatformStatsRecordSchema,
  parseGfgSubtimeToKolkataDateKey,
  PLATFORM_METRIC_CONFIG,
  PLATFORM_STATS_PROVIDERS,
  PlatformActivityDayListSchema,
  type NormalizedPlatformStatsRecord,
  type PlatformActivityDay,
} from "@/lib/activity";

export const GfgProfileApiResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    name: z.string().nullable().optional(),
    created_date: z.string().nullable().optional(),
    score: z.number().nonnegative().nullable().optional(),
    monthly_score: z.number().nonnegative().nullable().optional(),
    total_problems_solved: z.number().int().nonnegative(),
    institute_rank: z.union([z.string(), z.number()]).nullable().optional(),
    pod_solved_current_streak: z.number().int().nonnegative().nullable().optional(),
    pod_solved_longest_streak: z.number().int().nonnegative().nullable().optional(),
  }),
});

export const GfgSolvedProblemEntrySchema = z.object({
  slug: z.string().optional(),
  pname: z.string().optional(),
  lang: z.string().optional(),
  user_subtime: z.string().optional(),
});

export const GfgSubmissionsApiResponseSchema = z.object({
  status: z.string(),
  message: z.string().optional(),
  count: z.number().int().nonnegative().optional(),
  result: z
    .record(
      z.string(),
      z.record(z.string(), GfgSolvedProblemEntrySchema)
    )
    .optional(),
});

export interface NormalizedGfgResult {
  stats: NormalizedPlatformStatsRecord;
  dailyActivityDays: PlatformActivityDay[];
}

export function normalizeGfgResponses(input: {
  handle: string;
  profileUrl: string;
  profilePayload: unknown;
  submissionsPayload?: unknown | null;
  fetchedAtIso: string;
}): NormalizedGfgResult {
  const profileParsed = GfgProfileApiResponseSchema.parse(input.profilePayload);
  const profileData = profileParsed.data;

  const createdDateKey = profileData.created_date
    ? parseGfgSubtimeToKolkataDateKey(profileData.created_date)
    : null;

  let basicCount: number | null = null;
  let easyCount: number | null = null;
  let mediumCount: number | null = null;
  let hardCount: number | null = null;

  const dailySolvedByDate = new Map<string, Set<string>>();

  if (input.submissionsPayload) {
    const submissionsParsed = GfgSubmissionsApiResponseSchema.parse(
      input.submissionsPayload
    );
    if (submissionsParsed.status === "success" && submissionsParsed.result) {
      for (const [bucketName, problemsMap] of Object.entries(
        submissionsParsed.result
      )) {
        const keys = Object.entries(problemsMap);
        const normalizedBucket = bucketName.trim().toLowerCase();
        if (normalizedBucket === "basic") basicCount = keys.length;
        else if (normalizedBucket === "easy") easyCount = keys.length;
        else if (normalizedBucket === "medium") mediumCount = keys.length;
        else if (normalizedBucket === "hard") hardCount = keys.length;

        for (const [problemId, entry] of keys) {
          if (!entry.user_subtime) continue;
          const dateKey = parseGfgSubtimeToKolkataDateKey(entry.user_subtime);
          if (!dateKey) continue;
          if (createdDateKey && dateKey < createdDateKey) continue;

          const existing = dailySolvedByDate.get(dateKey) ?? new Set<string>();
          existing.add(problemId);
          dailySolvedByDate.set(dateKey, existing);
        }
      }
    }
  }

  const dailyActivityDays: PlatformActivityDay[] = PlatformActivityDayListSchema.parse(
    Array.from(dailySolvedByDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, problemSet]) => ({
        date,
        platform: "geeksforgeeks",
        value: problemSet.size,
        metricKind: "gfg-solved-timestamps",
        source: "live",
        fetchedAt: input.fetchedAtIso,
        available: true,
      }))
  );

  const solvedCount = profileData.total_problems_solved;
  const codingScore =
    typeof profileData.score === "number"
      ? Math.round(profileData.score)
      : null;

  const snapshotDate = isoTimestampToKolkataDateKey(input.fetchedAtIso);
  const config = PLATFORM_METRIC_CONFIG.geeksforgeeks;
  const policy = PLATFORM_STATS_PROVIDERS.geeksforgeeks.cachePolicy;

  const stats = NormalizedPlatformStatsRecordSchema.parse({
    platform: "geeksforgeeks",
    platformName: config.displayName,
    handle: input.handle,
    profileUrl: input.profileUrl,
    dataState: "fresh",
    solvedCount,
    solvedDisplayValue: String(solvedCount),
    qualifier: "exact",
    countingRule: config.countingRule,
    dailyMetricKind: config.metricKind,
    dailyMetricLabel: config.metricLabel,
    updatedAt: input.fetchedAtIso,
    snapshotDate,
    lastKnownGoodAt: input.fetchedAtIso,
    cacheStatus: "miss",
    cachePolicy: policy,
    sourceNote: `Live unofficial GFG public JSON adapter synced on ${formatShortHumanDate(snapshotDate)} (${dailyActivityDays.length > 0 ? `${dailyActivityDays.length} active solve days parsed` : "solved count only"}). Unofficial JSON endpoints may change without notice.`,
    errorMessage: null,
    secondaryMetric:
      codingScore !== null
        ? {
            label: "Coding Score",
            displayValue: String(codingScore),
            numericValue: codingScore,
          }
        : undefined,
    difficultyBreakdown:
      basicCount !== null ||
      easyCount !== null ||
      mediumCount !== null ||
      hardCount !== null
        ? {
            basic: basicCount,
            easy: easyCount,
            medium: mediumCount,
            hard: hardCount,
          }
        : undefined,
    historyCompleteness: dailyActivityDays.length > 0 ? "complete" : "partial",
    statsExtra: {
      codingScore,
      streak: profileData.pod_solved_current_streak ?? null,
    },
  });

  return {
    stats,
    dailyActivityDays,
  };
}
