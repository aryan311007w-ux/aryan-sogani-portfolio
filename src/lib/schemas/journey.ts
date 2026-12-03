import { z } from "zod";
import { RecordProvenanceSchema } from "./provenance";

export const JourneyNodeTypeSchema = z.enum([
  "skill",
  "project",
  "competition",
  "experience",
  "education",
  "achievement",
  "certification",
]);

export const JourneyEdgeRelationSchema = z.enum([
  "USES",
  "ASSOCIATED_WITH",
  "APPLIED_IN",
  "BUILT_AT",
  "VALIDATED_BY",
  "EVOLVED_TO",
]);

export const JourneyEdgeSchema = z.object({
  id: z.string().min(3),
  sourceId: z.string().min(3),
  targetId: z.string().min(3),
  relation: JourneyEdgeRelationSchema,
  annotation: z.string().max(160).optional(),
});

export const JourneyNodeSchema = z.object({
  id: z.string().min(3),
  type: JourneyNodeTypeSchema,
  label: z.string().min(1),
  subtitle: z.string().optional(),
  domain: z.enum(["systems", "frontend", "algorithms", "fullstack", "milestone"]),
  swimlaneIndex: z.number().int().nonnegative(),
  columnIndex: z.number().int().nonnegative(),
  publicationStatus: z.enum(["verified", "pending", "draft"]),
  provenance: RecordProvenanceSchema.optional(),
  href: z.string().optional(),
  accessibilitySummary: z.string().min(5),
});

export const JourneyAccessibleNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: JourneyNodeTypeSchema,
  accessibilitySummary: z.string(),
  connections: z.array(
    z.object({
      edgeId: z.string(),
      relation: JourneyEdgeRelationSchema,
      direction: z.enum(["outgoing", "incoming"]),
      peerId: z.string(),
      peerLabel: z.string(),
      peerType: JourneyNodeTypeSchema,
    })
  ),
});

export const JourneyGraphSchema = z.object({
  nodes: z.array(JourneyNodeSchema),
  edges: z.array(JourneyEdgeSchema),
  accessibleIndex: z.array(JourneyAccessibleNodeSchema),
  summary: z.object({
    totalNodes: z.number().int().nonnegative(),
    totalEdges: z.number().int().nonnegative(),
    excludedDraftOrPendingCount: z.number().int().nonnegative(),
  }),
});

export type JourneyNodeType = z.infer<typeof JourneyNodeTypeSchema>;
export type JourneyEdgeRelation = z.infer<typeof JourneyEdgeRelationSchema>;
export type JourneyEdge = z.infer<typeof JourneyEdgeSchema>;
export type JourneyNode = z.infer<typeof JourneyNodeSchema>;
export type JourneyAccessibleNode = z.infer<typeof JourneyAccessibleNodeSchema>;
export type JourneyGraph = z.infer<typeof JourneyGraphSchema>;
