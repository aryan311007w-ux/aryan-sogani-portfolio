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

export const HistoricalPlatformBaselineSchema = z.object({
  provider: z.enum(["github", "leetcode", "codeforces", "geeksforgeeks"]),
  handle: z.string().min(1),
  profileUrl: z.url(),
  capturedAt: z.iso.datetime(),
  sourceNote: z.string().min(5),
  metrics: z.record(z.string(), z.union([z.string(), z.number(), z.null()])),
});

export type GfgManualRecord = z.infer<typeof GfgManualRecordSchema>;
export type HistoricalPlatformBaseline = z.infer<
  typeof HistoricalPlatformBaselineSchema
>;
