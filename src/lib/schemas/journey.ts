import { z } from "zod";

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
  annotation: z.string().max(120).optional(),
});

export type JourneyNodeType = z.infer<typeof JourneyNodeTypeSchema>;
export type JourneyEdgeRelation = z.infer<typeof JourneyEdgeRelationSchema>;
export type JourneyEdge = z.infer<typeof JourneyEdgeSchema>;
