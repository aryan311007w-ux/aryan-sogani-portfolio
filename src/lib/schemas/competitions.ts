import { z } from "zod";
import { YearMonthSchema } from "./education";

export const CompetitionPublicationStatusSchema = z.enum([
  "verified",
  "pending",
  "draft",
]);

export const CompetitionSchema = z
  .object({
    id: z.string().regex(/^comp-[a-z0-9-]+$/),
    publicationStatus: CompetitionPublicationStatusSchema,
    eventIdentityVisibility: z.enum(["public", "redacted"]).default("public"),
    eventName: z.string().min(2).optional(),
    organizer: z.string().min(2).optional(),
    type: z.enum([
      "hackathon",
      "algorithmic-contest",
      "open-source-program",
      "design-build",
    ]),
    date: YearMonthSchema,
    resultOrPlacement: z.string().min(2).optional(),
    teamSize: z.number().int().min(1).optional(),
    role: z.string().min(2),
    summary: z.string().min(15).max(300),
    verification: z
      .object({
        status: z.enum([
          "verified-link",
          "official-certificate",
          "platform-standing",
        ]),
        proofUrl: z.url(),
        proofLabel: z.string().min(3),
      })
      .optional(),
    linkedProjectId: z.string().optional(),
    skillIds: z.array(z.string()).default([]),
  })
  .superRefine((entry, ctx) => {
    if (entry.publicationStatus === "verified") {
      if (
        !entry.eventName ||
        !entry.organizer ||
        !entry.resultOrPlacement ||
        entry.eventIdentityVisibility !== "public"
      ) {
        ctx.addIssue({
          code: "custom",
          message:
            "Verified competition records require public eventName, organizer, and resultOrPlacement.",
        });
      }
      if (!entry.verification) {
        ctx.addIssue({
          code: "custom",
          path: ["verification"],
          message:
            "Verified competition records require an official proofUrl and proofLabel.",
        });
      }
    }
  });

export type CompetitionPublicationStatus = z.infer<
  typeof CompetitionPublicationStatusSchema
>;
export type Competition = z.infer<typeof CompetitionSchema>;
