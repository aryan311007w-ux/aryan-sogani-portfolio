# Content Data Model & Schema Specification

**Purpose:** Define a strictly typed, Zod-validated content schema so the portfolio owner can add, edit, or reorder projects, competitions, skills, experience, achievements, certifications, and Journey Map connections purely through structured data files without modifying UI components.

**Integrity Rule:** This document defines **schema contracts, verified profile endpoints, 6-tier data provenance, and publication-gating rules**. Zero invented personal details, sample stats, fake awards, or unverified project links are permitted. Any unsupplied optional case-study fields remain explicitly empty/pending until supplied by the owner.

### Data Provenance Tiers
Every record carries explicit provenance distinguishing:
1. `owner-supplied`: Supplied directly by the owner (`src/content/*`).
2. `resume-supported`: Backed by `public/files/aryan-sogani-resume.pdf` (MUST NOT be misrepresented as independently publicly verified).
3. `verified-public-link`: Backed by verified external URLs (profiles, repositories, event pages, demo videos).
4. `historical-snapshot`: Static snapshot records explicitly stamped (e.g., `2026-11-30`, `isLiveData: false`).
5. `pending-verification`: Claims or submissions awaiting confirmation (e.g., *UnsaidTalks*).
6. `draft`: Unverified/incomplete entries held out of public listings (e.g., *The Unwritten Atlas: The Cursed Sea*, *haX baby*, *CodeQuezt*).

---

## 1. Schema Principles

1. **Single Source of Truth:** Every UI section reads from validated collections under `src/content/`.
2. **Publication Gating (`verified` vs. `pending` / `draft`):**
   - Public routes (`/` showcase, `/projects`, `/projects/[slug]`, `/journey`, `/resume`, `sitemap.xml`) read strictly through `getPublicProjects()`, `getPublicCompetitions()`, and `buildPublicJourneyGraph()` which filter to `publicationStatus === "verified"`.
   - **Initial Project Baseline:**
     - **SIH Team Catalyst (`Societal Innovation Collaboration Portal`):** Designated `publicationStatus: "verified"`, `ownership: "team"`, with documented personal contributions, live demo, team repo, and Smart India Hackathon Internal Round Shortlisted relationship.
     - **The Unwritten Atlas: The Cursed Sea:** Designated `publicationStatus: "draft"` until its repository URL and live demo URL are verified; excluded from public production routes until promoted.
   - **Unverified Hackathons & Competitions:** Unconfirmed event identities (*haX baby*, *CodeQuezt* categorized as `coding-competition`) remain `"draft"`, and unconfirmed submission status (*UnsaidTalks*) remains `"pending"`. Neither surfaces in public listings or as completed achievements.
3. **Build-Time Referential Integrity:** A validation helper (`validatePortfolioContent()`) runs during `next build` and tests to guarantee:
   - Every `skillId` referenced by a project, competition, or experience entry exists in `skills.ts`.
   - Every `projectId` referenced by a competition exists in `projects.ts` (and public verified competitions may only link to `verified` projects).
   - Every edge in `journey-graph.ts` points to valid existing node IDs (no dangling graph edges).
4. **No Arbitrary Proficiency Percentages:** Skills MUST NOT use fabricated `85%` or `92%` progress bars. Instead, skill weight/credibility is derived organically from verified linked projects, competitions, experience entries, and certifications.
5. **Preserved Historical Brief Records & Explicit Missing/Unconfigured Guard:** Owner-supplied education, skills, competition records, and historical statistics from the content brief are preserved verbatim in validated `src/content/` and `data/snapshots/` records. Any unpopulated required fields fail validation cleanly rather than silently displaying synthetic placeholder copy.

---

## 2. Core Content Entities (TypeScript + Zod Contract)

### 2.1 Personal Profile & Résumé Metadata (`src/content/profile.ts`)

```ts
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
  url: z.string().url(),
  showInHeader: z.boolean().default(false),
});

export const ProfileSchema = z.object({
  fullName: z.string().min(2),
  headline: z.string().min(10).max(120),
  editorialThesis: z.string().min(20).max(320).optional(),
  aboutParagraphs: z.array(z.string().min(20)).min(1),
  location: z.string().min(2),
  institutionSummary: z.string().min(2).optional(),
  availabilityStatus: z.object({
    label: z.string().min(2),
    acceptingOpportunities: z.boolean(),
    updatedAt: z.iso.date(),
  }).optional(),
  contactEmail: z.email(),
  resume: z.object({
    pdfPublicPath: z.string().startsWith("/"),
    fileName: z.string().endsWith(".pdf"),
    downloadLabel: z.string().min(2).default("Download Résumé"),
    lastUpdated: z.iso.date().optional(),
    sha256Checksum: z.string().optional(),
  }),
  platformHandles: PlatformHandlesSchema,
  socials: z.array(SocialLinkSchema).min(1),
  provenance: RecordProvenanceSchema.optional(),
});
```

### Verified External Profile Registry (Required Entries)

| Platform | Handle / Slug | Canonical URL |
| :--- | :--- | :--- |
| **GitHub** | `aryan311007w-ux` | `https://github.com/aryan311007w-ux` |
| **LinkedIn** | `aryan-jain-361a5b380` | `https://www.linkedin.com/in/aryan-jain-361a5b380/` |
| **LeetCode** | `whitegalaxy4746` | `https://leetcode.com/u/whitegalaxy4746/` |
| **Codeforces** | `aryan311007w` | `https://codeforces.com/profile/aryan311007w` |
| **GeeksforGeeks** | `aryan31d2xk` | `https://www.geeksforgeeks.org/profile/aryan31d2xk` |

---

### 2.2 Education (`src/content/education.ts`)

```ts
export const YearOrYearMonthSchema = z.union([
  z.string().regex(/^\d{4}-\d{2}$/),
  z.string().regex(/^\d{4}$/),
]);

export const EducationEntrySchema = z.object({
  id: z.string().regex(/^edu-[a-z0-9-]+$/),
  institution: z.string().min(2),
  shortName: z.string().min(2).optional(),
  location: z.string().min(2),
  degree: z.string().min(2),
  fieldOfStudy: z.string().min(2),
  startDate: YearOrYearMonthSchema,
  endDate: z.union([YearOrYearMonthSchema, z.literal("Present")]),
  gpa: z.string().optional(),             // e.g., "8.45/10"
  honors: z.array(z.string()).default([]),
  relevantCoursework: z.array(z.string()).default([]),
  linkedSkillIds: z.array(z.string()).default([]),
  provenance: RecordProvenanceSchema.optional(),
});
```

---

### 2.3 Skills & Technology Taxonomy (`src/content/skills.ts`)

```ts
export const SkillCategorySchema = z.enum([
  "programming-languages",
  "core-cs",
  "frontend",
  "backend",
  "database",
  "development-tools",
  "deployment",
]);

export const SkillSchema = z.object({
  id: z.string().regex(/^skill-[a-z0-9-]+$/),
  name: z.string().min(1),
  category: SkillCategorySchema,
  coreFocus: z.boolean().default(false),
  summary: z.string().max(180).optional(),
  journeyDomain: z.enum(["systems", "frontend", "algorithms", "fullstack"]),
  evidenceProjectIds: z.array(z.string()).default([]),
  evidenceCompetitionIds: z.array(z.string()).default([]),
});
```
*Note: Evidence counts (`usedInProjects`, `usedInCompetitions`, `usedInExperience`) are computed dynamically at build/render time from foreign-key references—zero manual duplication.*

---

### 2.4 Projects & Case Studies (`src/content/projects.ts`)

```ts
export const ProjectMetricSchema = z.object({
  label: z.string().min(2),
  value: z.string().min(1),
  verificationNote: z.string().min(5), // Explains exact measurement context (no unverified claims)
});

export const CaseStudySectionSchema = z.object({
  problemStatement: z.string().min(10).optional(),
  solution: z.string().min(10).optional(),
  constraints: z.array(z.string().min(5)).default([]),
  architectureOverview: z.string().min(20).optional(),
  keyDecisionsAndTradeoffs: z.array(
    z.object({
      decision: z.string().min(5),
      rationale: z.string().min(15),
      alternativeRejected: z.string().optional(),
    })
  ).default([]),
  outcomesAndLearnings: z.array(z.string().min(10)).default([]),
  architectureDiagramPath: z.string().optional(),
  pendingFields: z.array(z.string()).default([]),
});

export const ProjectSchema = z.object({
  id: z.string().regex(/^proj-[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  teamProjectName: z.string().min(2).optional(),
  publicationStatus: z.enum(["verified", "draft"]),
  ownership: z.enum(["team", "individual", "unspecified"]),
  tagline: z.string().min(10).max(200),
  category: z.enum(["systems", "full-stack", "frontend-3d", "developer-tools", "ai-ml", "research"]),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().nonnegative(),
  timeframe: z.object({
    start: YearOrYearMonthSchema,
    end: z.union([YearOrYearMonthSchema, z.literal("Ongoing")]),
  }).optional(),
  role: z.string().min(2),
  myContributions: z.array(z.string().min(3)).default([]),
  knownImplementationWork: z.array(z.string().min(3)).default([]),
  status: z.enum(["production", "active", "archived", "research", "in-progress"]),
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
}).superRefine((project, ctx) => {
  if (project.publicationStatus === "verified") {
    if (!project.links.repositoryUrl && !project.links.liveDemoUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["links"],
        message: "Verified projects must include at least one verified repository or live demo URL.",
      });
    }
    if (project.ownership === "team" && project.myContributions.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["myContributions"],
        message: "Team projects must explicitly list documented individual contributions.",
      });
    }
  }
});
```

### Initial Project Governance Registry
| Project Title | Ownership | Target `publicationStatus` | Current Rule |
| :--- | :--- | :--- | :--- |
| **Societal Innovation Collaboration Portal (`SIH Team Catalyst`)** | `team` | `verified` | Verified initial team project record with documented personal contributions, live demo, team repo, and Smart India Hackathon relationship. |
| **The Unwritten Atlas: The Cursed Sea** | `individual` | `draft` | Remains `draft` and excluded from public UI routes (`getPublicProjects()`) until both repository and live demo URLs are verified. |

---

### 2.5 Hackathons & Competitions (`src/content/competitions.ts`)

```ts
export const CompetitionSchema = z.object({
  id: z.string().regex(/^comp-[a-z0-9-]+$/),
  publicationStatus: z.enum(["verified", "pending", "draft"]),
  eventIdentityVisibility: z.enum(["public", "redacted"]).default("public"),
  eventName: z.string().min(2).optional(),
  shortAlias: z.string().min(2).optional(),
  organizer: z.string().min(2).optional(),
  type: z.enum(["hackathon", "coding-competition", "algorithmic-contest", "open-source-program", "design-build"]),
  categoryLabel: z.string().min(2),
  date: z.union([YearOrYearMonthSchema, z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  participationStatus: z.enum(["finalist", "shortlisted", "participant", "pending-confirmation"]),
  resultOrPlacement: z.string().min(2).optional(),
  teamSize: z.number().int().min(1).optional(),
  role: z.string().min(2),
  summary: z.string().min(10).max(360),
  eventUrl: z.url().optional(),
  demoUrl: z.url().optional(),
  certificateOrProofUrl: z.url().optional(),
  verification: z.object({
    status: z.enum(["verified-link", "official-certificate", "platform-standing", "resume-supported", "owner-supplied"]),
    proofUrl: z.url().optional(),
    proofLabel: z.string().min(3),
  }).optional(),
  linkedProjectId: z.string().optional(),
  associatedProjectMeta: z.object({
    id: z.string().regex(/^proj-[a-z0-9-]+$/),
    title: z.string().min(2),
    summary: z.string().min(5),
    demoUrl: z.url().optional(),
  }).optional(),
  skillIds: z.array(z.string()).default([]),
  provenance: RecordProvenanceSchema,
}).superRefine((entry, ctx) => {
  if (entry.publicationStatus === "verified") {
    if (!entry.eventName || entry.eventIdentityVisibility !== "public") {
      ctx.addIssue({
        code: "custom",
        message: "Verified competition records require public eventName.",
      });
    }
    if (!entry.eventUrl && !entry.demoUrl && !entry.certificateOrProofUrl && !entry.verification && !entry.linkedProjectId) {
      ctx.addIssue({
        code: "custom",
        path: ["provenance"],
        message: "Verified competition records require provenance backing (URL, certificate, résumé source, or linked verified project).",
      });
    }
  }
});
```
*Gating rule:* Public competition tables and the Engineering Journey Map render ONLY entries with `publicationStatus === "verified"`. All unverified hackathon submissions and unverified event identities MUST remain `"pending"` or `"draft"`.

---

### 2.6 Experience, Achievements & Certifications

```ts
export const ExperienceSchema = z.object({
  id: z.string().regex(/^exp-[a-z0-9-]+$/),
  role: z.string().min(2),
  organization: z.string().min(2),
  organizationUrl: z.string().url().optional(),
  employmentType: z.enum(["internship", "full-time", "part-time", "research", "open-source"]),
  location: z.string().min(2),
  startDate: z.string().regex(/^\d{4}-\d{2}$/),
  endDate: z.union([z.string().regex(/^\d{4}-\d{2}$/), z.literal("Present")]),
  summary: z.string().min(15),
  highlights: z.array(z.string().min(10)).min(1),
  skillIds: z.array(z.string()).min(1),
});

export const AchievementSchema = z.object({
  id: z.string().regex(/^ach-[a-z0-9-]+$/),
  title: z.string().min(2),
  issuerOrContext: z.string().min(2),
  date: z.string().regex(/^\d{4}-\d{2}$/),
  description: z.string().min(10),
  proofUrl: z.string().url().optional(),
  linkedSkillIds: z.array(z.string()).default([]),
});

export const CertificationSchema = z.object({
  id: z.string().regex(/^cert-[a-z0-9-]+$/),
  name: z.string().min(2),
  issuer: z.string().min(2),
  issueDate: z.string().regex(/^\d{4}-\d{2}$/),
  expirationDate: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  credentialId: z.string().optional(),
  verificationUrl: z.string().url(),
  skillIds: z.array(z.string()).default([]),
});
```

---

### 2.7 Engineering Journey Map Graph Model (`src/content/journey-graph.ts`)

Rather than maintaining a disconnected second copy of portfolio data, the Journey Graph **hydrates nodes automatically** from `skills`, `projects`, `competitions`, `experience`, `education`, and `achievements`, while allowing curated narrative edges and chronological grouping.

```ts
export const JourneyNodeTypeSchema = z.enum([
  "skill",
  "project",
  "competition",
  "experience",
  "education",
  "achievement",
]);

export const JourneyEdgeRelationSchema = z.enum([
  "USES",
  "ASSOCIATED_WITH",
  "APPLIED_IN",       // skill -> project | competition | experience
  "BUILT_AT",         // competition -> project
  "VALIDATED_BY",     // skill -> competition | certification
  "EVOLVED_TO",       // milestone -> milestone | project
]);

export const JourneyEdgeSchema = z.object({
  id: z.string().min(3),
  sourceId: z.string().min(3),
  targetId: z.string().min(3),
  relation: JourneyEdgeRelationSchema,
  annotation: z.string().max(120).optional(), // Short editorial caption shown in Inspector
});
```

**Automatic + Curated Graph Assembly Pipeline:**
1. **Derived Edges:** Automatically generated from `project.skillIds`, `competition.linkedProjectId`, `competition.skillIds`, and `experience.skillIds`.
2. **Curated Narrative Edges:** Optional explicit `EVOLVED_TO` links authored in `journey-graph.ts` (e.g., an education milestone leading to a research project).
3. **Deterministic Layout Assignment:** Each node carries a `yearMonth` / chronological tier (`x`-axis) and `domain` swimlane (`y`-axis: `Algorithms & CS`, `Systems & Backend`, `Frontend & Interactive`, `Milestones`) so layout remains deterministic across SSR and client hydration.

---

### 2.8 GeeksforGeeks Verified Manual Fallback & Preserved Historical Stats (`data/manual/geeksforgeeks.json` & `data/snapshots/`)

```ts
export const GfgManualRecordSchema = z.object({
  handle: z.literal("aryan31d2xk").or(z.string().min(1)),
  profileUrl: z.literal("https://www.geeksforgeeks.org/profile/aryan31d2xk").or(z.string().url()),
  codingScore: z.number().int().nonnegative().nullable(),
  problemsSolvedTotal: z.number().int().nonnegative().nullable(),
  difficultyBreakdown: z.object({
    school: z.number().int().nonnegative().nullable(),
    basic: z.number().int().nonnegative().nullable(),
    easy: z.number().int().nonnegative().nullable(),
    medium: z.number().int().nonnegative().nullable(),
    hard: z.number().int().nonnegative().nullable(),
  }),
  instituteRank: z.number().int().positive().nullable(),
  currentStreakDays: z.number().int().nonnegative().nullable(),
  verifiedAt: z.string().datetime(),     // Mandatory ISO-8601 timestamp of manual verification
  verificationMethod: z.literal("owner-verified-profile-snapshot"),
});

export const HistoricalMetricValueSchema = z.object({
  label: z.string().min(2),
  displayValue: z.string().min(1),       // e.g., "168+", "1277", "100+", "103+"
  numericValue: z.number().nonnegative(),
  qualifier: z.enum(["exact", "at-least"]),
});

export const HistoricalPlatformBaselineSchema = z.object({
  provider: z.enum(["github", "leetcode", "codeforces", "geeksforgeeks"]),
  handle: z.string().min(1),
  profileUrl: z.url(),
  snapshotDate: z.iso.date(),            // Explicit date e.g., "2026-11-30"
  capturedAt: z.iso.datetime(),
  isLiveData: z.literal(false),
  label: z.string().min(5),              // e.g., "Historical Snapshot (Not Live Data)"
  sourceType: z.literal("historical-snapshot"),
  sourceNote: z.string().min(5),
  metrics: z.array(HistoricalMetricValueSchema).min(1),
});
```
*Strict rule:* Nullable fields allow omitting any metric the owner chooses not to publish or cannot verify—never coerced to arbitrary placeholder integers. Historical statistics supplied in the owner's content brief are stored in validated snapshot/baseline files and preserved cleanly when live API retrieval is unavailable.

---

## 3. Content Authoring Workflow (Zero UI Edits)

1. Owner creates or updates data inside `src/content/*.ts` (or `data/manual/geeksforgeeks.json`).
2. `npm run validate:content` runs Zod + referential-integrity assertions across all files.
3. Static routes (`/projects/[slug]`, `/resume`, `/journey`, `/`) automatically re-index and rebuild without modifying a single React component.
