import { z } from "zod";

export const SkillCategorySchema = z.enum([
  "programming-languages",
  "core-cs",
  "frontend",
  "backend",
  "database",
  "development-tools",
  "deployment",
]);

export const JourneyDomainSchema = z.enum([
  "systems",
  "frontend",
  "algorithms",
  "fullstack",
]);

export const SkillSchema = z.object({
  id: z.string().regex(/^skill-[a-z0-9-]+$/),
  name: z.string().min(1),
  category: SkillCategorySchema,
  coreFocus: z.boolean().default(false),
  summary: z.string().max(180).optional(),
  journeyDomain: JourneyDomainSchema,
  evidenceProjectIds: z.array(z.string()).default([]),
  evidenceCompetitionIds: z.array(z.string()).default([]),
});

export type SkillCategory = z.infer<typeof SkillCategorySchema>;
export type JourneyDomain = z.infer<typeof JourneyDomainSchema>;
export type Skill = z.infer<typeof SkillSchema>;
