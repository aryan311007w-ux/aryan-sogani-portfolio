# System & Component Architecture: Developer HQ

**Stack:** Next.js (App Router, React 19) · TypeScript · Tailwind CSS v4 · React Three Fiber v9 (`three`) · Motion (`motion/react`) · Zod · Vercel  
**Design Alignment:** Proposal A (*Swiss Monograph / Technical Atelier*) from [DESIGN_DIRECTION.md](file:///c:/developer-portfolio/docs/DESIGN_DIRECTION.md).

---

## 1. Architectural Principles

1. **Server-First Data Orchestration:** All content validation, GitHub/Codeforces/LeetCode/GeeksforGeeks fetching, caching, and fallback resolution execute in Server Components or server-only modules. No provider credentials or upstream scraping logic ever ship to the browser.
2. **Zero-CLS Dynamic Islands:** Heavy interactive islands (the single 3D Hero Specimen and interactive charts/maps) sit inside explicitly sized containers so SSR HTML renders immediately with stable layout dimensions.
3. **Progressive Enhancement:** Every section—including the 3D showcase and the Engineering Journey Map—retains full semantic readability and navigation if WebGL is unavailable, `prefers-reduced-motion` is active, or JS chunks are delayed.
4. **Schema-Driven Content & Publication Gating:** UI components receive validated, strongly typed domain entities from `src/content/` and `src/lib/providers/`. Public routes and selectors (`getPublicProjects()`, `getPublicCompetitions()`, `buildPublicJourneyGraph()`) strictly filter to `publicationStatus === "verified"`, keeping `draft` projects (*The Unwritten Atlas: The Cursed Sea*) and `pending`/`draft` hackathon records out of production output until verified. Adding or promoting verified entries requires zero React layout changes.

---

## 2. Route Architecture (Next.js App Router)

| Route | Render Strategy | Purpose |
| :--- | :--- | :--- |
| `/` | Server Component + Streaming Suspense + ISR (`revalidate` / `'use cache'`) | Primary Developer HQ monograph: Hero + 3D Specimen, About & Education, Live Coding Telemetry Ledger, Interactive Engineering Journey Map, Featured Case Studies, Hackathons & Competitions, Skills Matrix, Experience/Achievements/Certifications, Contact & Résumé CTA. |
| `/projects` | Static / Build-validated Server Component | Full filterable index of **verified** engineering projects (`getPublicProjects()`; drafts excluded). |
| `/projects/[slug]` | `generateStaticParams` (SSG) | Deep-dive engineering case study for verified projects only (e.g., *SIH Team Catalyst*); `draft` slugs return `404` (`notFound()`) in production. |
| `/journey` | Server Component + Client Graph Island | Dedicated full-viewport Engineering Journey Map view built strictly from `verified` nodes/edges (`?node=<id>`). |
| `/resume` | Static Server Component + Print CSS | Clean, print-optimized web résumé synced from verified schema entities, with one-click download link to the static PDF (`/files/aryan-sogani-resume.pdf`). |
| `/api/stats` | Route Handler (`GET`) | Optional read-only diagnostics/refresh endpoint returning sanitized `ProviderEnvelope` telemetry statuses for configured profiles (`aryan311007w-ux`, `whitegalaxy4746`, `aryan311007w`, `aryan31d2xk`). |
| `/api/revalidate` | Route Handler (`POST`) | Secret-protected (`REVALIDATION_SECRET` header) webhook for manual or GitHub Actions scheduled cache invalidation (`revalidateTag`). |
| `/sitemap.ts` & `/robots.ts` | Metadata Route Handlers | Dynamic sitemap covering `/`, `/projects`, verified `/projects/[slug]` routes only, `/journey`, `/resume`, plus clean crawler directives. |

---

## 3. Repository Directory Blueprint (Future Implementation)

```text
c:\developer-portfolio\
├── docs/                           # Architecture & planning specs (current phase)
├── public/
│   ├── files/
│   │   └── aryan-sogani-resume.pdf # Owner's static résumé PDF (untouched asset)
│   └── og/                         # Static or generated Open Graph images
├── data/
│   ├── snapshots/                  # Committed last-known-good JSON snapshots (cold-start safety)
│   │   ├── github.snapshot.json
│   │   ├── codeforces.snapshot.json
│   │   └── leetcode.snapshot.json
│   └── manual/
│       └── geeksforgeeks.json      # Verified manual GFG profile record (schema-validated)
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root fonts (next/font), MotionProvider, skip-link, metadata
│   │   ├── globals.css             # Tailwind v4 @import + @theme + editorial tokens
│   │   ├── page.tsx                # Developer HQ home page with Suspense boundaries
│   │   ├── projects/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   ├── journey/page.tsx
│   │   ├── resume/page.tsx
│   │   └── api/
│   │       ├── stats/route.ts
│   │       └── revalidate/route.ts
│   ├── content/                    # Owner-authored structured portfolio data
│   │   ├── profile.ts              # Aryan Sogani profile, bio, email, résumé metadata, 5 verified profiles
│   │   ├── verified-profiles.ts    # External profile registry (GitHub, LinkedIn, LC, CF, GFG)
│   │   ├── education.ts            # IIIT Pune B.Tech ECE (2025–2029, CGPA 8.45/10, coursework)
│   │   ├── experience.ts           # Empty until verified work experience is supplied
│   │   ├── skills.ts               # Categorized skills (excludes website stack TypeScript)
│   │   ├── projects.ts             # SIH Team Catalyst (verified) + The Unwritten Atlas (draft)
│   │   ├── competitions.ts         # Verified + draft (haX baby, CodeQuezt) + pending (UnsaidTalks)
│   │   ├── achievements.ts         # Empty / derived from verified achievements
│   │   ├── historical-stats.ts     # Nov 30, 2026 historical baselines (LC, CF, GFG)
│   │   ├── selectors.ts            # Public publicationStatus === "verified" filtering selectors
│   │   ├── portfolio.ts            # Assembled PortfolioDataset export
│   │   └── journey-graph.ts        # Derived + curated edges linking verified nodes only
│   ├── lib/
│   │   ├── schemas/                # Zod schemas for content + provenance + provider contracts
│   │   ├── content/                # validator.ts, selectors.ts, resume.ts (PDF check)
│   │   ├── providers/              # Isolated server-only platform adapters (Milestone 4)
│   │   ├── cache/                  # Cache + snapshot + optional Upstash Redis persistence (Milestone 4)
│   │   └── journey/                # buildGraph.ts (deterministic verified Journey Graph builder)
│   └── components/
│       ├── providers/              # MotionProvider, ThemeProvider
│       ├── layout/                 # MastheadNav, FolioSection, Footer
│       ├── hero/                   # HeroSection, HeroSpecimenLoader, HeroScene3D, HeroSvgFallback
│       ├── telemetry/              # TelemetryLedger, GitHubPanel, LeetCodePanel, CodeforcesPanel, GfgPanel, ProvenanceBadge
│       ├── journey/                # EngineeringJourneyMap, JourneyCanvas, JourneyInspector, JourneyAccessibleList
│       ├── projects/               # ProjectIndex, ProjectRow, CaseStudyArticle
│       ├── profile/                # AboutEducation, SkillsMatrix, CompetitionsLedger, ExperienceTimeline, AchievementsCerts, ContactBlock
│       └── ui/                     # HairlineButton, TagChip, DataTable, MotionReveal
└── next.config.ts
```

---

## 4. Server vs. Client Boundary Design

| Component Layer | Execution Context | Responsibilities |
| :--- | :--- | :--- |
| `src/app/**/page.tsx` & `TelemetrySection` | **Server Component** | Reads validated `src/content/*` modules; awaits isolated providers inside `<Suspense>` so fast static sections stream immediately while live stats hydrate cleanly. |
| `HeroSection` (text, CTAs, metadata) | **Server Component** | Renders `h1`, thesis, availability badge, and CTAs immediately in initial HTML for sub-2s LCP. |
| `HeroSpecimenLoader` -> `HeroScene3D` | **Client Component (`dynamic`, `ssr: false`)** | Checks `WebGL2`/`WebGL` support, `prefers-reduced-motion`, and device heuristic; mounts R3F `<Canvas>` inside a pre-sized container or renders `<HeroSvgFallback>`. |
| `TelemetryLedger` (tabs, chart hover tooltips) | **Client Component (hydrated from Server props)** | Receives normalized `ProviderEnvelope<T>` props from Server Components; handles platform tab switching, Codeforces rating tooltip scrubbing, and repo filtering without client-side API secrets. |
| `EngineeringJourneyMap` | **Client Component (hydrated from Server-validated graph)** | Renders the interactive node-link schematic + accessible list mode, node inspection drawer, and category filters. |
| `MotionProvider` | **Client Component** | Wraps root children in `<MotionConfig reducedMotion="user">` from `motion/react`. |

---

## 5. Single 3D Hero Architecture & Fallback Pipeline

To obey the rule *"One high-quality 3D experience is preferable to many unnecessary 3D elements"* and prevent mobile regressions:

1. **Procedural Geometry Only (No Heavy `.glb` Payloads):**
   - The hero specimen is built procedurally using Three.js primitives (`IcosahedronGeometry` / faceted topological node lattice + instanced vertex markers + crisp `EdgesGeometry` wireframe accents) styled to match the Swiss Monograph palette (`#EFECE4` matte ceramic surface, `#141413` edges, `#D9481E` focal vertex).
   - Zero external texture/model downloads keep the 3D chunk lightweight and deterministic.
2. **Pre-Sized Aspect Container (Zero CLS):**
   - Desktop: Right-hand `5-column` slot (`min-h-[380px] lg:h-[520px]`).
   - Mobile: Compact `h-[260px]` architectural frame below the hero CTA group (never blocking CTA visibility above the fold).
3. **Capability & Motion Gating (`HeroSpecimenLoader`):**
   - Before importing `HeroScene3D`:
     1. Check `window.matchMedia('(prefers-reduced-motion: reduce)').matches` -> render static high-precision `<HeroSvgFallback animated={false} />`.
     2. Probe `canvas.getContext('webgl2') || canvas.getContext('webgl')` -> if unavailable or hardware acceleration disabled, render `<HeroSvgFallback />`.
     3. Wrap `<Canvas>` in a React `ErrorBoundary` listening for `webglcontextlost` -> gracefully revert to `<HeroSvgFallback />` if GPU context drops.
4. **Lazy Hydration:**
   - Use `next/dynamic(() => import('./HeroScene3D'), { ssr: false, loading: () => <HeroSvgFallback /> })`, triggered only after mount (or IntersectionObserver visibility) so initial HTML paint and font rendering remain completely unblocked.

---

## 6. Signature Feature: Interactive Engineering Journey Map

The **Engineering Journey Map** unifies the portfolio into a connected engineering evidence graph instead of isolated sections.

### 6.1 Graph Ontology
- **Node Types (`4` distinct visual shapes + mono prefixes):**
  - `skill` (`SKL`) — Core languages, systems, frameworks, algorithms.
  - `project` (`PRJ`) — Built systems and case studies.
  - `competition` (`CMP`) — Hackathons and algorithmic contests.
  - `milestone` (`MLS`) — Education, internships/experience, certifications, major achievements.
- **Typed Directed Edges:**
  - `APPLIED_IN`: Skill -> Project / Competition
  - `BUILT_AT`: Competition -> Project
  - `VALIDATED_BY`: Skill -> Competition / Certification
  - `GROWTH_FROM`: Milestone -> Skill / Project

- **Graph Hygiene & Draft Exclusion:** `buildPublicJourneyGraph()` only indexes nodes with `publicationStatus === "verified"`. Draft projects (such as *The Unwritten Atlas: The Cursed Sea*) and `pending`/`draft` hackathon submissions or event identities are automatically omitted from public graph edges and UI views until promoted to `verified`.

### 6.2 Dual-Mode Accessible Architecture
1. **Interactive Schematic Canvas (SVG + Pan/Filter + Motion):**
   - Renders deterministic layered/timeline coordinates computed server-side (no unstable physics jitter on load, zero layout shifts).
   - Users can filter by domain (`Systems`, `Frontend/3D`, `Algorithms`, `Full-Stack`), search/highlight a node, hover/focus to illuminate upstream prerequisites and downstream outcomes (`1st-degree` neighborhood highlight; non-connected nodes dim softly).
   - Selecting any node opens the **Inspector Drawer** showing evidence summary, dates, verification links, and direct deep links (e.g., `/projects/[slug]`, GitHub repo, Devpost proof).
2. **Accessible Ledger & Mobile Mode (`JourneyAccessibleList`):**
   - On `< 768px` viewports—or via a visible **"Schematic / Structured List"** toggle available to all users—the map presents a grouped, keyboard-navigable accordion/list preserving identical filtering and relationship cross-links.
   - Screen readers interact cleanly with semantic `<button aria-expanded>`, `aria-controls`, and `aria-live="polite"` selection announcements rather than trapping focus inside raw `<svg>` coordinates.

---

## 7. Responsive Layout Strategy (Mobile-First)

| Breakpoint | Grid Structure | Key Adaptations |
| :--- | :--- | :--- |
| **Base Mobile (`< 640px`)** | Single-column flow (`px-5`), `1px` full-bleed section dividers | Sticky compact top bar (`Brand + Quick Menu + Résumé CTA`); Hero stacks headline/CTAs first, compact architectural frame below; Telemetry uses tabbed single-platform focus; Journey Map defaults to Structured List with optional interactive toggle. |
| **Tablet (`640px – 1023px`)** | 6-column grid (`px-8`) | Side-by-side platform summary cards; 2-column skills and competition cards; Journey Map interactive schematic unlocked cleanly. |
| **Desktop (`>= 1024px`)** | 12-column editorial monograph (`px-12` / `max-w-7xl`) | Asymmetric 3/9 folio split (sticky section index on left rail, deep content canvas on right); Hero 7/5 split with live 3D Specimen; full interactive Journey Map schematic + docked Inspector Panel. |

---

## 8. Accessibility & SEO Architecture

### Accessibility (WCAG 2.2 AA)
- **Skip Navigation:** First focusable element `<a href="#main-content">Skip to main content</a>`.
- **Landmark Discipline:** Strict `<header>`, `<nav aria-label="...">`, `<main id="main-content">`, `<section aria-labelledby="...">`, `<footer>`.
- **Keyboard & Focus:** Visible `2px` Signal Vermilion focus-visible rings (`outline-offset: 2px`), logical tab order, `Escape` closes drawers/modals and restores focus to trigger.
- **Charts & Telemetry:** All visual charts (Codeforces rating line, LeetCode distribution bar, GitHub activity) include an accessible summary table or `aria-label` data narration so data never relies solely on color or mouse hover.

### SEO & Discoverability
- Next.js Metadata API (`generateMetadata` per `/projects/[slug]` route) with canonical URLs, Open Graph cards, and Twitter metadata.
- JSON-LD structured data (`Person` schema linking verified GitHub, LinkedIn, LeetCode, Codeforces, and GeeksforGeeks profiles, plus `SoftwareSourceCode` / `CreativeWork` exclusively for `verified` case study pages).
- Semantic HTML headings (`h1` strictly once per route, ordered `h2` -> `h3` hierarchy).
