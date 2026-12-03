import { z } from "zod";
import { YearMonthSchema } from "./education";

export const ProjectPublicationStatusSchema = z.enum(["verified", "draft"]);

export const ProjectMetricSchema = z.object({
  label: z.string().min(2),
  value: z.string().min(1),
  verificationNote: z.string().min(5),
});

export const CaseStudySectionSchema = z.object({
  problemStatement: z.string().min(30),
  constraints: z.array(z.string().min(5)).min(1),
  architectureOverview: z.string().min(40),
  keyDecisionsAndTradeoffs: z
    .array(
      z.object({
        decision: z.string().min(5),
        rationale: z.string().min(15),
        alternativeRejected: z.string().optional(),
      })
    )
    .min(1),
  outcomesAndLearnings: z.array(z.string().min(10)).min(1),
  architectureDiagramPath: z.string().optional(),
});

export const ProjectSchema = z
  .object({
    id: z.string().regex(/^proj-[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(2),
    publicationStatus: ProjectPublicationStatusSchema,
    tagline: z.string().min(10).max(160),
    category: z.enum([
      "systems",
      "full-stack",
      "frontend-3d",
      "developer-tools",
      "ai-ml",
      "research",
    ]),
    featured: z.boolean().default(false),
    displayOrder: z.number().int().nonnegative(),
    timeframe: z.object({
      start: YearMonthSchema,
      end: z.union([YearMonthSchema, z.literal("Ongoing")]),
    }),
    role: z.string().min(2),
    status: z.enum(["production", "active", "archived", "research", "in-progress"]),
    links: z.object({
      repositoryUrl: z.url().optional(),
      liveDemoUrl: z.url().optional(),
      writeupUrl: z.url().optional(),
    }),
    skillIds: z.array(z.string()).min(1),
    competitionId: z.string().optional(),
    verifiedMetrics: z.array(ProjectMetricSchema).default([]),
    caseStudy: CaseStudySectionSchema.optional(),
  })
  .superRefine((project, ctx) => {
    if (project.publicationStatus === "verified") {
      if (!project.links.repositoryUrl && !project.links.liveDemoUrl) {
        ctx.addIssue({
          code: "custom",
          path: ["links"],
          message:
            "Verified projects must include at least one verified repository or live demo URL.",
        });
      }
      if (!project.caseStudy) {
        ctx.addIssue({
          code: "custom",
          path: ["caseStudy"],
          message: "Verified projects must include complete caseStudy documentation.",
        });
      }
    }
  });

export type ProjectPublicationStatus = z.infer<typeof ProjectPublicationStatusSchema>;
export type ProjectMetric = z.infer<typeof ProjectMetricSchema>;
export type CaseStudySection = z.infer<typeof CaseStudySectionSchema>;
export type Project = z.infer<typeof ProjectSchema>;
