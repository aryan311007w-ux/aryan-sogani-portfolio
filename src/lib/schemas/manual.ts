import { z } from "zod";

export const GfgManualRecordSchema = z.object({
  handle: z.string().min(1),
  profileUrl: z.url(),
  codingScore: z.number().int().nonnegative().nullable(),
  problemsSolvedTotal: z.number().int().nonnegative().nullable(),
  difficultyBreakdown: z.object({
    school: z.number().int().nonnegative().nullable(),
    basic: z.number().int().nonnegative().nullable(),
    easy: z.number().int().nonnegative().nullable(),
    medium: z.number().int().nonnegative().nullable(),
    hard: z.number().int().nonnegative().nullable(),
  }),
  instituteRank: z.number().int().positive().nullable(),
  currentStreakDays: z.number().int().nonnegative().nullable(),
  verifiedAt: z.iso.datetime(),
  verificationMethod: z.literal("owner-verified-profile-snapshot"),
});

export const HistoricalMetricValueSchema = z.object({
  label: z.string().min(2),
  displayValue: z.string().min(1),
  numericValue: z.number().nonnegative(),
  qualifier: z.enum(["exact", "at-least"]),
});

export const HistoricalPlatformBaselineSchema = z.object({
  provider: z.enum(["github", "leetcode", "codeforces", "geeksforgeeks"]),
  handle: z.string().min(1),
  profileUrl: z.url(),
  snapshotDate: z.iso.date(),
  capturedAt: z.iso.datetime(),
  isLiveData: z.literal(false),
  label: z.string().min(5),
  sourceType: z.literal("historical-snapshot"),
  sourceNote: z.string().min(5),
  metrics: z.array(HistoricalMetricValueSchema).min(1),
});

export type GfgManualRecord = z.infer<typeof GfgManualRecordSchema>;
export type HistoricalMetricValue = z.infer<typeof HistoricalMetricValueSchema>;
export type HistoricalPlatformBaseline = z.infer<
  typeof HistoricalPlatformBaselineSchema
>;
