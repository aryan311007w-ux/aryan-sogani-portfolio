import { z } from "zod";
import { YearMonthSchema } from "./education";

export const ExperienceSchema = z.object({
  id: z.string().regex(/^exp-[a-z0-9-]+$/),
  role: z.string().min(2),
  organization: z.string().min(2),
  organizationUrl: z.url().optional(),
  employmentType: z.enum([
    "internship",
    "full-time",
    "part-time",
    "research",
    "open-source",
  ]),
  location: z.string().min(2),
  startDate: YearMonthSchema,
  endDate: z.union([YearMonthSchema, z.literal("Present")]),
  summary: z.string().min(15),
  highlights: z.array(z.string().min(10)).min(1),
  skillIds: z.array(z.string()).min(1),
});

export type Experience = z.infer<typeof ExperienceSchema>;
