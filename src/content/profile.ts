import { VERIFIED_PROFILES } from "@/content/verified-profiles";
import { ProfileSchema, type Profile } from "@/lib/schemas";

const rawProfile: Profile = {
  fullName: "Aryan Sogani",
  headline: "Full-Stack Developer & Competitive Programmer",
  institutionSummary:
    "Indian Institute of Information Technology, Pune (IIIT Pune) — B.Tech Electronics & Communication Engineering (2025–2029)",
  aboutParagraphs: [
    "Electronics and Communication Engineering undergraduate at IIIT Pune, focused on full-stack development and competitive programming.",
    "Interested in building useful products, solving engineering problems, and learning through hackathons and independent projects.",
  ],
  location: "Pune, Maharashtra, India",
  contactEmail: "aryaniiitpune@gmail.com",
  resume: {
    pdfPublicPath: "/files/aryan-sogani-resume.pdf",
    fileName: "aryan-sogani-resume.pdf",
    downloadLabel: "Download Résumé",
  },
  platformHandles: VERIFIED_PROFILES.handles,
  socials: VERIFIED_PROFILES.links,
  provenance: {
    sourceType: "owner-supplied",
    sourceNote:
      "Owner-supplied profile identity, biography, contact email, academic metadata, and verified external profile URLs.",
    verifiedPublicly: false,
  },
};

export const PROFILE: Profile = ProfileSchema.parse(rawProfile);
