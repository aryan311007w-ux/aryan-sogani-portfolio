import { z } from "zod";

export const YearMonthSchema = z.string().regex(/^\d{4}-\d{2}$/, {
  error: "Expected YYYY-MM date format.",
});

export const EducationEntrySchema = z.object({
  id: z.string().regex(/^edu-[a-z0-9-]+$/),
  institution: z.string().min(2),
  location: z.string().min(2),
  degree: z.string().min(2),
  fieldOfStudy: z.string().min(2),
  startDate: YearMonthSchema,
  endDate: z.union([YearMonthSchema, z.literal("Present")]),
  gpa: z.string().optional(),
  honors: z.array(z.string()).default([]),
  relevantCoursework: z.array(z.string()).default([]),
  linkedSkillIds: z.array(z.string()).default([]),
});

export type EducationEntry = z.infer<typeof EducationEntrySchema>;
