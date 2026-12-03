import { z } from "zod";

export const ProvenanceSourceSchema = z.enum([
  "owner-supplied",
  "resume-supported",
  "verified-public-link",
  "historical-snapshot",
  "pending-verification",
  "draft",
]);

export const RecordProvenanceSchema = z.object({
  sourceType: ProvenanceSourceSchema,
  sourceNote: z.string().min(5),
  verifiedPublicly: z.boolean(),
  capturedOrVerifiedAt: z.string().optional(),
});

export type ProvenanceSource = z.infer<typeof ProvenanceSourceSchema>;
export type RecordProvenance = z.infer<typeof RecordProvenanceSchema>;
