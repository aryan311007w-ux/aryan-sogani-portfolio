import { z } from "zod";
import { CompetitionSchema, type Competition } from "@/lib/schemas";

const rawCompetitions: Competition[] = [
  {
    id: "comp-cortex-2026",
    publicationStatus: "verified",
    eventIdentityVisibility: "public",
    eventName: "CORTEX 2026 — MIT-WPU",
    organizer: "MIT-WPU",
    type: "hackathon",
    categoryLabel: "Bioengineering and Assistive Technology Hackathon",
    date: "2026",
    participationStatus: "finalist",
    resultOrPlacement:
      "Finalist — Shortlisted after online screening to pitch an assistive technology solution for older adults in the hybrid finale before an industry jury.",
    role: "Finalist",
    summary:
      "Shortlisted after online screening to pitch an assistive technology solution for older adults in the hybrid finale before an industry jury.",
    verification: {
      status: "resume-supported",
      proofLabel: "Supplied résumé",
    },
    skillIds: [],
    provenance: {
      sourceType: "resume-supported",
      sourceNote:
        "Supported by owner's supplied résumé; no independent public jury URL or prize claim asserted.",
      verifiedPublicly: false,
    },
  },
  {
    id: "comp-smart-india-hackathon",
    publicationStatus: "verified",
    eventIdentityVisibility: "public",
    eventName: "Smart India Hackathon",
    organizer: "Smart India Hackathon",
    type: "hackathon",
    categoryLabel: "National Hackathon",
    participationStatus: "shortlisted",
    resultOrPlacement: "Internal Round Shortlisted",
    role: "Team Member (SIH Team Catalyst)",
    summary:
      "Internal Round Shortlisted with SIH Team Catalyst for the Societal Innovation Collaboration Portal.",
    demoUrl: "https://sih-frontend-lake-one.vercel.app/",
    verification: {
      status: "owner-supplied",
      proofUrl: "https://github.com/raghatatetanu93-bot/sih-team-catalyst",
      proofLabel: "SIH Team Catalyst Repository",
    },
    linkedProjectId: "proj-sih-team-catalyst",
    skillIds: [
      "skill-react",
      "skill-nodejs",
      "skill-expressjs",
      "skill-mongodb",
      "skill-jwt",
      "skill-rest-apis",
    ],
    provenance: {
      sourceType: "owner-supplied",
      sourceNote:
        "Internal Round Shortlisted status supplied by owner and linked to verified team repository SIH Team Catalyst.",
      verifiedPublicly: false,
    },
  },
  {
    id: "comp-toggle-wars",
    publicationStatus: "verified",
    eventIdentityVisibility: "public",
    eventName: "Toggle Wars",
    organizer: "WeMakeDevs / Flagsmith",
    type: "hackathon",
    categoryLabel: "Hackathon",
    participationStatus: "participant",
    role: "Participant",
    summary:
      "Hackathon entry featuring ApplyFlow, including Flagsmith experimentation work and experiment 1450.",
    eventUrl: "https://www.wemakedevs.org/hackathons/flagsmith",
    demoUrl: "https://youtu.be/aXGHP6b2qwY",
    verification: {
      status: "verified-link",
      proofUrl: "https://www.wemakedevs.org/hackathons/flagsmith",
      proofLabel: "Official WeMakeDevs / Flagsmith Event Page",
    },
    associatedProjectMeta: {
      id: "proj-applyflow",
      title: "ApplyFlow",
      summary:
        "Flagsmith experimentation work including experiment 1450 built for Toggle Wars.",
      demoUrl: "https://youtu.be/aXGHP6b2qwY",
    },
    skillIds: [],
    provenance: {
      sourceType: "verified-public-link",
      sourceNote:
        "Official hackathon event URL and demo video supplied; participant status only with no prize or placement claimed.",
      verifiedPublicly: true,
    },
  },
  {
    id: "comp-agntid-security-challenge",
    publicationStatus: "verified",
    eventIdentityVisibility: "public",
    eventName: "AGNTID Agent Security Challenge",
    type: "hackathon",
    categoryLabel: "AI Agent Security Hackathon",
    participationStatus: "participant",
    role: "Participant",
    summary:
      "Participated in the AGNTID Agent Security Challenge with submitted demo walkthrough.",
    eventUrl: "https://luma.com/voramom4",
    demoUrl: "https://youtu.be/R1uIM6f1oFI",
    verification: {
      status: "verified-link",
      proofUrl: "https://luma.com/voramom4",
      proofLabel: "AGNTID Event Page (Luma)",
    },
    skillIds: [],
    provenance: {
      sourceType: "verified-public-link",
      sourceNote:
        "Official event URL and demo video URL supplied; recorded separately from Toggle Wars.",
      verifiedPublicly: true,
    },
  },
  {
    id: "comp-hax-baby",
    publicationStatus: "draft",
    eventIdentityVisibility: "redacted",
    eventName: "haX baby",
    type: "hackathon",
    categoryLabel: "Hackathon",
    participationStatus: "participant",
    role: "Participant",
    summary:
      "Pending verification of exact event title and official identity; kept in draft status.",
    skillIds: [],
    provenance: {
      sourceType: "draft",
      sourceNote:
        "Exact event title and identity pending verification; excluded from public listings.",
      verifiedPublicly: false,
    },
  },
  {
    id: "comp-codequezt",
    publicationStatus: "draft",
    eventIdentityVisibility: "redacted",
    eventName: "CodeQuezt",
    type: "coding-competition",
    categoryLabel: "Coding Competition",
    date: "2026-11-29",
    participationStatus: "participant",
    role: "Participant",
    summary:
      "Coding competition record (possible match: CodeQuezt #36 — November 29, 2026); exact event identity requires confirmation.",
    eventUrl:
      "https://internshala.com/competitions/codequezt-36-coding-challenge/",
    skillIds: [],
    provenance: {
      sourceType: "draft",
      sourceNote:
        "Possible match CodeQuezt #36 (2026-11-29); kept in draft until exact event identity is confirmed.",
      verifiedPublicly: false,
    },
  },
  {
    id: "comp-unsaidtalks",
    publicationStatus: "pending",
    eventIdentityVisibility: "public",
    eventName: "AI-Powered Career Development Hackathon",
    shortAlias: "UnsaidTalks",
    organizer: "UnsaidTalks Education",
    type: "hackathon",
    categoryLabel: "Hackathon",
    participationStatus: "pending-confirmation",
    role: "Participant (Submission Unconfirmed)",
    summary:
      "Submission status has not been confirmed; kept in pending status and excluded from completed achievements.",
    eventUrl:
      "https://unstop.com/hackathons/ai-powered-career-development-hackathon-unsaidtalks-education-1821954",
    skillIds: [],
    provenance: {
      sourceType: "pending-verification",
      sourceNote:
        "Submission status unconfirmed; never render as a completed submission or achievement.",
      verifiedPublicly: false,
    },
  },
];

export const COMPETITIONS: Competition[] = z
  .array(CompetitionSchema)
  .parse(rawCompetitions);
