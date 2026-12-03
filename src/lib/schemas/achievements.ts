import { z } from "zod";
import { YearMonthSchema } from "./education";

export const AchievementSchema = z.object({
  id: z.string().regex(/^ach-[a-z0-9-]+$/),
  title: z.string().min(2),
  issuerOrContext: z.string().min(2),
  date: YearMonthSchema,
  description: z.string().min(10),
  proofUrl: z.url().optional(),
  linkedSkillIds: z.array(z.string()).default([]),
});

export const CertificationSchema = z.object({
  id: z.string().regex(/^cert-[a-z0-9-]+$/),
  name: z.string().min(2),
  issuer: z.string().min(2),
  issueDate: YearMonthSchema,
  expirationDate: YearMonthSchema.optional(),
  credentialId: z.string().optional(),
  verificationUrl: z.url(),
  skillIds: z.array(z.string()).default([]),
});

export type Achievement = z.infer<typeof AchievementSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
