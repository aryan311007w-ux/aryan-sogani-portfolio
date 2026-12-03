import { z } from "zod";

export const SocialPlatformSchema = z.enum([
  "github",
  "linkedin",
  "leetcode",
  "codeforces",
  "geeksforgeeks",
  "x",
  "website",
]);

export const SocialLinkSchema = z.object({
  platform: SocialPlatformSchema,
  label: z.string().min(1),
  handle: z.string().min(1),
  url: z.url(),
  showInHeader: z.boolean().default(false),
});

export const PlatformHandlesSchema = z.object({
  github: z.string().min(1),
  leetcode: z.string().min(1),
  codeforces: z.string().min(1),
  geeksforgeeks: z.string().min(1),
});

export const VerifiedProfilesRegistrySchema = z.object({
  handles: PlatformHandlesSchema,
  links: z.array(SocialLinkSchema).min(5),
});

export const ProfileSchema = z.object({
  fullName: z.string().min(2),
  headline: z.string().min(10).max(120),
  editorialThesis: z.string().min(20).max(320),
  aboutParagraphs: z.array(z.string().min(20)).min(1),
  location: z.string().min(2),
  availabilityStatus: z.object({
    label: z.string().min(2),
    acceptingOpportunities: z.boolean(),
    updatedAt: z.iso.date(),
  }),
  contactEmail: z.email(),
  resume: z.object({
    pdfPublicPath: z.string().startsWith("/"),
    fileName: z.string().endsWith(".pdf"),
    lastUpdated: z.iso.date(),
    sha256Checksum: z.string().optional(),
  }),
  platformHandles: PlatformHandlesSchema,
  socials: z.array(SocialLinkSchema).min(1),
});

export type SocialPlatform = z.infer<typeof SocialPlatformSchema>;
export type SocialLink = z.infer<typeof SocialLinkSchema>;
export type VerifiedProfilesRegistry = z.infer<typeof VerifiedProfilesRegistrySchema>;
export type Profile = z.infer<typeof ProfileSchema>;
