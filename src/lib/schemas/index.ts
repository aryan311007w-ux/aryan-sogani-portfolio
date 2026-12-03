import { z } from "zod";
import { AchievementSchema, CertificationSchema } from "./achievements";
import { CompetitionSchema } from "./competitions";
import { EducationEntrySchema } from "./education";
import { ExperienceSchema } from "./experience";
import { JourneyEdgeSchema } from "./journey";
import {
  GfgManualRecordSchema,
  HistoricalPlatformBaselineSchema,
} from "./manual";
import { ProfileSchema } from "./profile";
import { ProjectSchema } from "./projects";
import { SkillSchema } from "./skills";

export const PortfolioDatasetSchema = z.object({
  profile: ProfileSchema,
  education: z.array(EducationEntrySchema).min(1),
  skills: z.array(SkillSchema).min(1),
  projects: z.array(ProjectSchema),
  competitions: z.array(CompetitionSchema),
  experience: z.array(ExperienceSchema),
  achievements: z.array(AchievementSchema),
  certifications: z.array(CertificationSchema),
  journeyEdges: z.array(JourneyEdgeSchema),
  gfgManual: GfgManualRecordSchema.optional(),
  historicalBaselines: z.array(HistoricalPlatformBaselineSchema).default([]),
});

export type PortfolioDataset = z.infer<typeof PortfolioDatasetSchema>;

export * from "./achievements";
export * from "./competitions";
export * from "./education";
export * from "./experience";
export * from "./journey";
export * from "./manual";
export * from "./profile";
export * from "./projects";
export * from "./provenance";
export * from "./skills";
