import { z } from "zod";
import { RecordProvenanceSchema } from "./provenance";

export const YearMonthSchema = z.string().regex(/^\d{4}-\d{2}$/, {
  error: "Expected YYYY-MM date format.",
});

export const YearOrYearMonthSchema = z.union([
  YearMonthSchema,
  z.string().regex(/^\d{4}$/, { error: "Expected YYYY or YYYY-MM format." }),
]);

export const EducationEntrySchema = z.object({
  id: z.string().regex(/^edu-[a-z0-9-]+$/),
  institution: z.string().min(2),
  shortName: z.string().min(2).optional(),
  location: z.string().min(2),
  degree: z.string().min(2),
  fieldOfStudy: z.string().min(2),
  startDate: YearOrYearMonthSchema,
  endDate: z.union([YearOrYearMonthSchema, z.literal("Present")]),
  gpa: z.string().optional(),
  honors: z.array(z.string()).default([]),
  relevantCoursework: z.array(z.string()).default([]),
  linkedSkillIds: z.array(z.string()).default([]),
  provenance: RecordProvenanceSchema.optional(),
});

export type EducationEntry = z.infer<typeof EducationEntrySchema>;
