# Content Data Model & Schema Specification

**Purpose:** Define a strictly typed, Zod-validated content schema so the portfolio owner can add, edit, or reorder projects, competitions, skills, experience, achievements, certifications, and Journey Map connections purely through structured data files without modifying UI components.

**Integrity Rule:** This document contains **schema contracts, verified profile endpoints, and publication-gating rules**. Zero invented personal details, sample stats, fake achievements, or unverified project links are permitted. Any prior brief artifacts not yet present in this local workspace (such as *SIH Team Catalyst* links/copy, education, skills, competition records, and historical statistics) must be supplied into `src/content/` during Milestone 2 intake without fabrication.

---

## 1. Schema Principles

1. **Single Source of Truth:** Every UI section reads from validated collections under `src/content/`.
2. **Publication Gating (`verified` vs. `pending` / `draft`):**
   - Public routes (`/` showcase, `/projects`, `/projects/[slug]`, `/journey`, `/resume`, `sitemap.xml`) read strictly through `getPublicProjects()`, `getPublicCompetitions()`, and `buildPublicJourneyGraph()` which filter to `publicationStatus === "verified"`.
   - **Initial Project Baseline:**
     - **SIH Team Catalyst:** Designated `verified` project record slot (pending re-attachment of the owner's supplied project writeup and links from their prior brief).
     - **The Unwritten Atlas: The Cursed Sea:** Designated `publicationStatus: "draft"` until its repository URL and live demo URL are verified; excluded from public production routes until promoted.
   - **Unverified Hackathons & Event Identities:** Any unverified hackathon submission or event identity MUST remain in `publicationStatus: "pending"` or `"draft"` (optionally with redacted event identity) and MUST NOT surface publicly.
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
  editorialThesis: z.string().min(20).max(320),
  aboutParagraphs: z.array(z.string().min(20)).min(1),
  location: z.string().min(2),
  availabilityStatus: z.object({
    label: z.string().min(2),         // e.g., configured role availability string
    acceptingOpportunities: z.boolean(),
    updatedAt: z.string().date(),
  }),
  contactEmail: z.string().email(),
  resume: z.object({
    pdfPublicPath: z.string().startsWith("/"),
    fileName: z.string().endsWith(".pdf"),
    lastUpdated: z.string().date(),
    sha256Checksum: z.string().optional(),
  }),
  platformHandles: z.object({
    github: z.literal("aryan311007w-ux").or(z.string().min(1)),
    leetcode: z.literal("whitegalaxy4746").or(z.string().min(1)),
    codeforces: z.literal("aryan311007w").or(z.string().min(1)),
    geeksforgeeks: z.literal("aryan31d2xk").or(z.string().min(1)),
  }),
  socials: z.array(SocialLinkSchema).min(1),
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
export const EducationEntrySchema = z.object({
  id: z.string().regex(/^edu-[a-z0-9-]+$/),
  institution: z.string().min(2),
  location: z.string().min(2),
  degree: z.string().min(2),
  fieldOfStudy: z.string().min(2),
  startDate: z.string().regex(/^\d{4}-\d{2}$/),
  endDate: z.union([z.string().regex(/^\d{4}-\d{2}$/), z.literal("Present")]),
  gpa: z.string().optional(),             // Only displayed if verified & provided
  honors: z.array(z.string()).default([]),
  relevantCoursework: z.array(z.string()).default([]),
  linkedSkillIds: z.array(z.string()).default([]),
});
```

---

### 2.3 Skills & Technology Taxonomy (`src/content/skills.ts`)

```ts
export const SkillCategorySchema = z.enum([
  "languages",
  "frontend-3d",
  "backend-systems",
  "databases-infra",
  "algorithms-cs",
  "tooling-testing",
]);

export const SkillSchema = z.object({
  id: z.string().regex(/^skill-[a-z0-9-]+$/),
  name: z.string().min(1),
  category: SkillCategorySchema,
  coreFocus: z.boolean().default(false),
  summary: z.string().max(180).optional(),
  journeyDomain: z.enum(["systems", "frontend", "algorithms", "fullstack"]),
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
  problemStatement: z.string().min(30),
  constraints: z.array(z.string().min(5)).min(1),
  architectureOverview: z.string().min(40),
  keyDecisionsAndTradeoffs: z.array(
    z.object({
      decision: z.string().min(5),
      rationale: z.string().min(15),
      alternativeRejected: z.string().optional(),
    })
  ).min(1),
  outcomesAndLearnings: z.array(z.string().min(10)).min(1),
  architectureDiagramPath: z.string().optional(),
});

export const ProjectSchema = z.object({
  id: z.string().regex(/^proj-[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  publicationStatus: z.enum(["verified", "draft"]),
  tagline: z.string().min(10).max(160),
  category: z.enum(["systems", "full-stack", "frontend-3d", "developer-tools", "ai-ml", "research"]),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().nonnegative(),
  timeframe: z.object({
    start: z.string().regex(/^\d{4}-\d{2}$/),
    end: z.union([z.string().regex(/^\d{4}-\d{2}$/), z.literal("Ongoing")]),
  }),
  role: z.string().min(2),
  status: z.enum(["production", "active", "archived", "research", "in-progress"]),
  links: z.object({
    repositoryUrl: z.string().url().optional(),
    liveDemoUrl: z.string().url().optional(),
    writeupUrl: z.string().url().optional(),
  }),
  skillIds: z.array(z.string()).min(1),
  competitionId: z.string().optional(), // Set if project originated at a hackathon/competition
  verifiedMetrics: z.array(ProjectMetricSchema).default([]),
  caseStudy: CaseStudySectionSchema.optional(),
}).superRefine((project, ctx) => {
  if (project.publicationStatus === "verified") {
    if (!project.links.repositoryUrl && !project.links.liveDemoUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["links"],
        message: "Verified projects must include at least one verified repository or live demo URL.",
      });
    }
    if (!project.caseStudy) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["caseStudy"],
        message: "Verified projects must include complete caseStudy documentation.",
      });
    }
  }
});
```

### Initial Project Governance Registry
| Project Title | Target `publicationStatus` | Current Rule |
| :--- | :--- | :--- |
| **SIH Team Catalyst** | `verified` | Verified project slot; populate directly from the owner's supplied brief copy and verified links during Milestone 2. |
| **The Unwritten Atlas: The Cursed Sea** | `draft` | Remains `draft` and excluded from public UI routes (`getPublicProjects()`) until both repository and live demo URLs are verified. |

---

### 2.5 Hackathons & Competitions (`src/content/competitions.ts`)

```ts
export const CompetitionSchema = z.object({
  id: z.string().regex(/^comp-[a-z0-9-]+$/),
  publicationStatus: z.enum(["verified", "pending", "draft"]),
  eventIdentityVisibility: z.enum(["public", "redacted"]).default("public"),
  eventName: z.string().min(2).optional(),   // May be omitted/redacted while pending/draft
  organizer: z.string().min(2).optional(),
  type: z.enum(["hackathon", "algorithmic-contest", "open-source-program", "design-build"]),
  date: z.string().regex(/^\d{4}-\d{2}$/),
  resultOrPlacement: z.string().min(2).optional(),
  teamSize: z.number().int().min(1).optional(),
  role: z.string().min(2),
  summary: z.string().min(15).max(300),
  verification: z.object({
    status: z.enum(["verified-link", "official-certificate", "platform-standing"]),
    proofUrl: z.string().url(),
    proofLabel: z.string().min(3),
  }).optional(),
  linkedProjectId: z.string().optional(),
  skillIds: z.array(z.string()).default([]),
}).superRefine((entry, ctx) => {
  if (entry.publicationStatus === "verified") {
    if (!entry.eventName || !entry.organizer || !entry.resultOrPlacement || entry.eventIdentityVisibility !== "public") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Verified competition records require public eventName, organizer, and resultOrPlacement.",
      });
    }
    if (!entry.verification) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["verification"],
        message: "Verified competition records require an official proofUrl and proofLabel.",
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

export const HistoricalPlatformBaselineSchema = z.object({
  provider: z.enum(["github", "leetcode", "codeforces", "geeksforgeeks"]),
  handle: z.string().min(1),
  profileUrl: z.string().url(),
  capturedAt: z.string().datetime(),     // Timestamp of owner's historical brief record
  sourceNote: z.string().min(5),         // e.g., "Preserved historical baseline from owner brief"
  metrics: z.record(z.string(), z.union([z.string(), z.number(), z.null()])),
});
```
*Strict rule:* Nullable fields allow omitting any metric the owner chooses not to publish or cannot verify—never coerced to arbitrary placeholder integers. Historical statistics supplied in the owner's content brief are stored in validated snapshot/baseline files and preserved cleanly when live API retrieval is unavailable.

---

## 3. Content Authoring Workflow (Zero UI Edits)

1. Owner creates or updates data inside `src/content/*.ts` (or `data/manual/geeksforgeeks.json`).
2. `npm run validate:content` runs Zod + referential-integrity assertions across all files.
3. Static routes (`/projects/[slug]`, `/resume`, `/journey`, `/`) automatically re-index and rebuild without modifying a single React component.
