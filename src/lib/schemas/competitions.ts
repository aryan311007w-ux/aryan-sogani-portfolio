import { z } from "zod";
import { YearOrYearMonthSchema } from "./education";
import { RecordProvenanceSchema } from "./provenance";

export const CompetitionPublicationStatusSchema = z.enum([
  "verified",
  "pending",
  "draft",
]);

export const CompetitionTypeSchema = z.enum([
  "hackathon",
  "coding-competition",
  "algorithmic-contest",
  "open-source-program",
  "design-build",
]);

export const ParticipationStatusSchema = z.enum([
  "finalist",
  "shortlisted",
  "participant",
  "pending-confirmation",
]);

export const CompetitionSchema = z
  .object({
    id: z.string().regex(/^comp-[a-z0-9-]+$/),
    publicationStatus: CompetitionPublicationStatusSchema,
    eventIdentityVisibility: z.enum(["public", "redacted"]).default("public"),
    eventName: z.string().min(2).optional(),
    shortAlias: z.string().min(2).optional(),
    organizer: z.string().min(2).optional(),
    type: CompetitionTypeSchema,
    categoryLabel: z.string().min(2),
    date: z
      .union([
        YearOrYearMonthSchema,
        z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      ])
      .optional(),
    participationStatus: ParticipationStatusSchema,
    resultOrPlacement: z.string().min(2).optional(),
    teamSize: z.number().int().min(1).optional(),
    role: z.string().min(2),
    summary: z.string().min(10).max(360),
    eventUrl: z.url().optional(),
    demoUrl: z.url().optional(),
    certificateOrProofUrl: z.url().optional(),
    verification: z
      .object({
        status: z.enum([
          "verified-link",
          "official-certificate",
          "platform-standing",
          "resume-supported",
          "owner-supplied",
        ]),
        proofUrl: z.url().optional(),
        proofLabel: z.string().min(3),
      })
      .optional(),
    linkedProjectId: z.string().optional(),
    associatedProjectMeta: z
      .object({
        id: z.string().regex(/^proj-[a-z0-9-]+$/),
        title: z.string().min(2),
        summary: z.string().min(5),
        demoUrl: z.url().optional(),
      })
      .optional(),
    skillIds: z.array(z.string()).default([]),
    provenance: RecordProvenanceSchema,
  })
  .superRefine((entry, ctx) => {
    if (entry.publicationStatus === "verified") {
      if (!entry.eventName || entry.eventIdentityVisibility !== "public") {
        ctx.addIssue({
          code: "custom",
          message: "Verified competition records require public eventName.",
        });
      }
      if (
        !entry.eventUrl &&
        !entry.demoUrl &&
        !entry.certificateOrProofUrl &&
        !entry.verification &&
        !entry.linkedProjectId
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["provenance"],
          message:
            "Verified competition records require provenance backing (URL, certificate, résumé source, or linked verified project).",
        });
      }
    }
  });

export type CompetitionPublicationStatus = z.infer<
  typeof CompetitionPublicationStatusSchema
>;
export type CompetitionType = z.infer<typeof CompetitionTypeSchema>;
export type ParticipationStatus = z.infer<typeof ParticipationStatusSchema>;
export type Competition = z.infer<typeof CompetitionSchema>;
