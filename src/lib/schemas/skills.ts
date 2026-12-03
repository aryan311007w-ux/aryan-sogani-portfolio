import { z } from "zod";

export const SkillCategorySchema = z.enum([
  "languages",
  "frontend-3d",
  "backend-systems",
  "databases-infra",
  "algorithms-cs",
  "tooling-testing",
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
});

export type SkillCategory = z.infer<typeof SkillCategorySchema>;
export type JourneyDomain = z.infer<typeof JourneyDomainSchema>;
export type Skill = z.infer<typeof SkillSchema>;
