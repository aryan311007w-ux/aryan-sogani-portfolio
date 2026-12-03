import { z } from "zod";
import { YearOrYearMonthSchema } from "./education";
import { RecordProvenanceSchema } from "./provenance";

export const ProjectPublicationStatusSchema = z.enum(["verified", "draft"]);

export const ProjectOwnershipSchema = z.enum([
  "team",
  "individual",
  "unspecified",
]);

export const ProjectMetricSchema = z.object({
  label: z.string().min(2),
  value: z.string().min(1),
  verificationNote: z.string().min(5),
});

export const CaseStudySectionSchema = z.object({
  problemStatement: z.string().min(10).optional(),
  solution: z.string().min(10).optional(),
  constraints: z.array(z.string().min(5)).default([]),
  architectureOverview: z.string().min(20).optional(),
  keyDecisionsAndTradeoffs: z
    .array(
      z.object({
        decision: z.string().min(5),
        rationale: z.string().min(15),
        alternativeRejected: z.string().optional(),
      })
    )
    .default([]),
  outcomesAndLearnings: z.array(z.string().min(10)).default([]),
  architectureDiagramPath: z.string().optional(),
  pendingFields: z.array(z.string()).default([]),
});

export const ProjectSchema = z
  .object({
    id: z.string().regex(/^proj-[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(2),
    teamProjectName: z.string().min(2).optional(),
    publicationStatus: ProjectPublicationStatusSchema,
    ownership: ProjectOwnershipSchema,
    tagline: z.string().min(10).max(200),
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
    timeframe: z
      .object({
        start: YearOrYearMonthSchema,
        end: z.union([YearOrYearMonthSchema, z.literal("Ongoing")]),
      })
      .optional(),
    role: z.string().min(2),
    myContributions: z.array(z.string().min(3)).default([]),
    knownImplementationWork: z.array(z.string().min(3)).default([]),
    status: z.enum([
      "production",
      "active",
      "archived",
      "research",
      "in-progress",
    ]),
    links: z.object({
      repositoryUrl: z.url().optional(),
      liveDemoUrl: z.url().optional(),
      writeupUrl: z.url().optional(),
    }),
    skillIds: z.array(z.string()).default([]),
    techStackLabels: z.array(z.string()).default([]),
    competitionId: z.string().optional(),
    relatedAchievementLabel: z.string().optional(),
    verifiedMetrics: z.array(ProjectMetricSchema).default([]),
    caseStudy: CaseStudySectionSchema.optional(),
    provenance: RecordProvenanceSchema,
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
      if (project.ownership === "team" && project.myContributions.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["myContributions"],
          message:
            "Team projects must explicitly list documented individual contributions.",
        });
      }
    }
  });

export type ProjectPublicationStatus = z.infer<
  typeof ProjectPublicationStatusSchema
>;
export type ProjectOwnership = z.infer<typeof ProjectOwnershipSchema>;
export type ProjectMetric = z.infer<typeof ProjectMetricSchema>;
export type CaseStudySection = z.infer<typeof CaseStudySectionSchema>;
export type Project = z.infer<typeof ProjectSchema>;
