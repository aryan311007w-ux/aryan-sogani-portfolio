import { z } from "zod";
import { ACTIVITY_TIMEZONE, isValidIsoDateKey } from "./dates";

export const CodingPlatformIdSchema = z.enum([
  "leetcode",
  "codeforces",
  "geeksforgeeks",
]);

export const ActivityMetricKindSchema = z.enum([
  "leetcode-submissions",
  "codeforces-submissions",
  "gfg-solved-timestamps",
]);

export const ActivitySourceStatusSchema = z.enum([
  "live",
  "cached",
  "manual",
  "historical-baseline",
  "not-synced",
  "unavailable",
]);

export const PlatformStatsFreshnessStateSchema = z.enum([
  "fresh",
  "stale",
  "historical-fallback",
  "unavailable",
]);

export const AggregateDataStateSchema = z.enum([
  "fresh",
  "stale",
  "partial",
  "historical-fallback",
  "unavailable",
]);

export const IsoDateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected calendar date key in YYYY-MM-DD format.")
  .refine(isValidIsoDateKey, "Invalid calendar date value.");

export const PLATFORM_METRIC_CONFIG: Record<
  CodingPlatformId,
  {
    displayName: string;
    metricKind: ActivityMetricKind;
    metricLabel: string;
    shortUnit: string;
    countingRule: string;
    futureSourceNote: string;
  }
> = {
  leetcode: {
    displayName: "LeetCode",
    metricKind: "leetcode-submissions",
    metricLabel: "LeetCode daily submissions",
    shortUnit: "submissions",
    countingRule:
      "Counts accepted problems solved from verified LeetCode statistics (submitStatsGlobal All-difficulty accepted count), distinct from daily submissionCalendar events.",
    futureSourceNote:
      "Public GraphQL userCalendar.submissionCalendar (submission counts, not guaranteed unique accepted solves).",
  },
  codeforces: {
    displayName: "Codeforces",
    metricKind: "codeforces-submissions",
    metricLabel: "Codeforces daily submissions",
    shortUnit: "submissions",
    countingRule:
      "Counts distinct problems with an accepted (OK) verdict from official user.status records, never total submission attempts.",
    futureSourceNote:
      "Official Codeforces user.status API timestamps and verdicts (respects >= 2s spacing in M5 integration).",
  },
  geeksforgeeks: {
    displayName: "GeeksforGeeks",
    metricKind: "gfg-solved-timestamps",
    metricLabel: "GeeksforGeeks solved timestamps",
    shortUnit: "solved timestamps",
    countingRule:
      "Uses verified solved-problem count from GFG profile statistics (or verified historical/manual record until M5 adapter syncs).",
    futureSourceNote:
      "Isolated best-effort solved-problem timestamp adapter (no official public statistics API).",
  },
};

export const PlatformActivityDaySchema = z
  .object({
    date: IsoDateKeySchema,
    platform: CodingPlatformIdSchema,
    value: z.number().int().nonnegative(),
    metricKind: ActivityMetricKindSchema,
    source: ActivitySourceStatusSchema,
    fetchedAt: z.iso.datetime({ offset: true }).nullable(),
    available: z.boolean(),
  })
  .superRefine((entry, ctx) => {
    const expectedMetric = PLATFORM_METRIC_CONFIG[entry.platform].metricKind;
    if (entry.metricKind !== expectedMetric) {
      ctx.addIssue({
        code: "custom",
        path: ["metricKind"],
        message: `Platform "${entry.platform}" requires metricKind "${expectedMetric}", got "${entry.metricKind}".`,
      });
    }
  });

export const PlatformActivityDayListSchema = z
  .array(PlatformActivityDaySchema)
  .superRefine((days, ctx) => {
    const seen = new Set<string>();
    days.forEach((day, index) => {
      const compositeKey = `${day.platform}:${day.date}`;
      if (seen.has(compositeKey)) {
        ctx.addIssue({
          code: "custom",
          path: [index, "date"],
          message: `Duplicate daily activity record for "${day.platform}" on "${day.date}".`,
        });
      }
      seen.add(compositeKey);
    });
  });

export const PlatformDailyCellStateSchema = z.object({
  value: z.number().int().nonnegative().nullable(),
  metricKind: ActivityMetricKindSchema,
  metricLabel: z.string().min(3),
  available: z.boolean(),
  source: ActivitySourceStatusSchema,
  fetchedAt: z.iso.datetime({ offset: true }).nullable(),
});

export const CrossPlatformActivityDaySchema = z.object({
  date: IsoDateKeySchema,
  activePlatformCount: z.number().int().min(0).max(3),
  leetcode: PlatformDailyCellStateSchema,
  codeforces: PlatformDailyCellStateSchema,
  geeksforgeeks: PlatformDailyCellStateSchema,
});

export const ProviderCacheStatusSchema = z.enum([
  "not-configured",
  "hit",
  "miss",
  "stale",
]);

export const ProviderCachePolicySchema = z.object({
  strategy: z.enum([
    "nextjs-cache-with-snapshot",
    "isolated-adapter-with-manual-fallback",
  ]),
  revalidateSeconds: z.number().int().positive(),
  scheduleHint: z.string().min(5),
  cacheTag: z.string().min(3),
});

export const ProviderSyncStateSchema = z.object({
  platform: CodingPlatformIdSchema,
  platformName: z.string().min(2),
  handle: z.string().min(1),
  profileUrl: z.url(),
  metricKind: ActivityMetricKindSchema,
  metricLabel: z.string().min(3),
  status: ActivitySourceStatusSchema,
  available: z.boolean(),
  totalsAvailable: z.boolean(),
  cacheStatus: ProviderCacheStatusSchema,
  syncedAt: z.iso.datetime({ offset: true }).nullable(),
  lastKnownGoodAt: z.iso.datetime({ offset: true }).nullable(),
  errorMessage: z.string().nullable(),
  disclosure: z.string().min(10),
});

export const NormalizedPlatformStatsRecordSchema = z
  .object({
    platform: CodingPlatformIdSchema,
    platformName: z.string().min(2),
    handle: z.string().min(1),
    profileUrl: z.url(),
    dataState: PlatformStatsFreshnessStateSchema,
    solvedCount: z.number().int().nonnegative().nullable(),
    solvedDisplayValue: z.string().min(1),
    qualifier: z.enum(["exact", "at-least", "unavailable"]),
    countingRule: z.string().min(10),
    dailyMetricKind: ActivityMetricKindSchema,
    dailyMetricLabel: z.string().min(3),
    updatedAt: z.iso.datetime({ offset: true }).nullable(),
    snapshotDate: IsoDateKeySchema.nullable(),
    lastKnownGoodAt: z.iso.datetime({ offset: true }).nullable(),
    cacheStatus: ProviderCacheStatusSchema,
    cachePolicy: ProviderCachePolicySchema,
    sourceNote: z.string().min(5),
    errorMessage: z.string().nullable(),
    secondaryMetric: z
      .object({
        label: z.string().min(2),
        displayValue: z.string().min(1),
        numericValue: z.number().nonnegative(),
      })
      .optional(),
    difficultyBreakdown: z
      .object({
        basic: z.number().int().nonnegative().nullable().optional(),
        easy: z.number().int().nonnegative().nullable().optional(),
        medium: z.number().int().nonnegative().nullable().optional(),
        hard: z.number().int().nonnegative().nullable().optional(),
      })
      .optional(),
    historyCompleteness: z
      .enum(["complete", "partial", "snapshot-fallback"])
      .optional(),
    statsExtra: z
      .object({
        rating: z.number().int().nullable().optional(),
        maxRating: z.number().int().nullable().optional(),
        rank: z.string().nullable().optional(),
        maxRank: z.string().nullable().optional(),
        contestsAttended: z.number().int().nonnegative().nullable().optional(),
        totalActiveDays: z.number().int().nonnegative().nullable().optional(),
        streak: z.number().int().nonnegative().nullable().optional(),
        codingScore: z.number().int().nonnegative().nullable().optional(),
      })
      .optional(),
  })
  .superRefine((record, ctx) => {
    const expectedMetric = PLATFORM_METRIC_CONFIG[record.platform].metricKind;
    if (record.dailyMetricKind !== expectedMetric) {
      ctx.addIssue({
        code: "custom",
        path: ["dailyMetricKind"],
        message: `Platform "${record.platform}" requires dailyMetricKind "${expectedMetric}".`,
      });
    }
    if (record.dataState === "unavailable") {
      if (record.solvedCount !== null || record.qualifier !== "unavailable") {
        ctx.addIssue({
          code: "custom",
          path: ["solvedCount"],
          message:
            'Unavailable platform stats records must set solvedCount to null and qualifier to "unavailable".',
        });
      }
    } else if (record.solvedCount === null) {
      ctx.addIssue({
        code: "custom",
        path: ["solvedCount"],
        message: `Platform stats in state "${record.dataState}" require a non-null solvedCount.`,
      });
    }
  });

export const DynamicProblemSolvingSummarySchema = z.object({
  aggregateState: AggregateDataStateSchema,
  aggregateCount: z.number().int().nonnegative().nullable(),
  aggregateDisplayValue: z.string().min(1),
  aggregateLabel: z.literal("Platform-reported solves"),
  crossPlatformDeduplication: z.literal(false),
  syncedPlatforms: z.array(CodingPlatformIdSchema),
  unsyncedPlatforms: z.array(CodingPlatformIdSchema),
  stalePlatforms: z.array(CodingPlatformIdSchema),
  lastUpdatedAt: z.iso.datetime({ offset: true }).nullable(),
  snapshotDate: IsoDateKeySchema.nullable(),
  snapshotHumanDate: z.string().nullable(),
  isLiveSynchronized: z.boolean(),
  activeLiveTotalProviders: z.number().int().min(0).max(3),
  cacheRevalidationSummary: z.string().min(10),
  honestyDisclosure: z.string().min(20),
  platforms: z.array(NormalizedPlatformStatsRecordSchema).length(3),
});

export const ProblemSolvingShowcaseDataSchema = z.object({
  timezone: z.literal(ACTIVITY_TIMEZONE),
  anchorDate: IsoDateKeySchema,
  summary: DynamicProblemSolvingSummarySchema,
  providers: z.object({
    leetcode: ProviderSyncStateSchema,
    codeforces: ProviderSyncStateSchema,
    geeksforgeeks: ProviderSyncStateSchema,
  }),
  days: z.array(CrossPlatformActivityDaySchema),
  hasAnyDailyData: z.boolean(),
});

export type CodingPlatformId = z.infer<typeof CodingPlatformIdSchema>;
export type ActivityMetricKind = z.infer<typeof ActivityMetricKindSchema>;
export type ActivitySourceStatus = z.infer<typeof ActivitySourceStatusSchema>;
export type PlatformStatsFreshnessState = z.infer<
  typeof PlatformStatsFreshnessStateSchema
>;
export type AggregateDataState = z.infer<typeof AggregateDataStateSchema>;
export type PlatformActivityDay = z.infer<typeof PlatformActivityDaySchema>;
export type PlatformDailyCellState = z.infer<
  typeof PlatformDailyCellStateSchema
>;
export type CrossPlatformActivityDay = z.infer<
  typeof CrossPlatformActivityDaySchema
>;
export type ProviderCachePolicy = z.infer<typeof ProviderCachePolicySchema>;
export type ProviderSyncState = z.infer<typeof ProviderSyncStateSchema>;
export type NormalizedPlatformStatsRecord = z.infer<
  typeof NormalizedPlatformStatsRecordSchema
>;
export type DynamicProblemSolvingSummary = z.infer<
  typeof DynamicProblemSolvingSummarySchema
>;
export type HistoricalProblemSolvingSummary = DynamicProblemSolvingSummary;
export type ProblemSolvingShowcaseData = z.infer<
  typeof ProblemSolvingShowcaseDataSchema
>;
