# Phased Development Roadmap: Developer HQ

**Precondition:** Implementation begins **only after** the product owner approves the specifications in `docs/` and supplies verified personal content inputs (or approves unconfigured schema scaffolding prior to final content injection).

---

## Phase Overview

| Phase | Milestone Name | Primary Focus | Key Verification Gate |
| :--- | :--- | :--- | :--- |
| **M0** | **Design Approval & Content Intake** | Owner sign-off on Direction A + intake of verified bio, handles, projects, competitions, résumé PDF. | Signed-off design choice + raw owner asset inventory complete. |
| **M1** | **Foundation, Tooling & Design Tokens** | Git init, Next.js App Router + TypeScript + Tailwind v4 `@theme`, fonts, MotionConfig, Vitest/Playwright setup. | Clean `npm run build`, lint, typecheck, and R3F/React 19 dependency verification. |
| **M2** | **Content Schema & Referential Validator** | Zod schemas (`src/lib/schemas`), structured `src/content/*` modules, graph assembly engine. | `validate:content` unit tests pass with 100% foreign-key integrity. |
| **M3** | **Editorial Core Shell & Static Portfolio Sections** | Masthead, Hero copy, About & Education, Projects Index + `/projects/[slug]`, Competitions, Skills, Experience/Certs, `/resume`, Contact. | Full semantic HTML + responsive layout readable with JS animations disabled. |
| **M4** | **Statistics Providers & Resilience Layer** | GitHub, Codeforces, LeetCode, GeeksforGeeks providers, ETag/throttling, snapshot fallback, Telemetry Ledger UI. | Contract & failure-injection tests confirm graceful fallback on `403`/`429`/timeout. |
| **M5** | **3D Hero Specimen & Engineering Journey Map** | Lazy R3F topological specimen + SVG fallback; interactive Journey Map Schematic + Accessible List + Inspector Drawer. | Zero-CLS verification, WebGL disabled test, `prefers-reduced-motion` pass, keyboard navigation pass. |
| **M6** | **Hardening, Audit & Vercel Launch** | SEO/JSON-LD, OG images, security headers, Lighthouse/CWV audit, accessibility audit, Vercel preview & prod deploy. | All gates in [QUALITY_CHECKLIST.md](file:///c:/developer-portfolio/docs/QUALITY_CHECKLIST.md) signed off green. |

---

## Detailed Milestone Breakdown

### Milestone 0 — Design Approval & Verified Content Intake
* **Activities:**
  * Review and approve Proposal A (*Swiss Monograph / Technical Atelier*) or request palette/type adjustments.
  * Ingest verified owner content from the owner's prior brief into the workspace without fabrication:
    * Verified profile links (already confirmed):
      - GitHub: `https://github.com/aryan311007w-ux` (`aryan311007w-ux`)
      - LinkedIn: `https://www.linkedin.com/in/aryan-jain-361a5b380/` (`aryan-jain-361a5b380`)
      - LeetCode: `https://leetcode.com/u/whitegalaxy4746/` (`whitegalaxy4746`)
      - Codeforces: `https://codeforces.com/profile/aryan311007w` (`aryan311007w`)
      - GeeksforGeeks: `https://www.geeksforgeeks.org/profile/aryan31d2xk` (`aryan31d2xk`)
    * Preserved prior brief records: education, skills, verified competition records, historical platform statistics, bio, email, and résumé PDF.
    * Initial project inputs:
      - *SIH Team Catalyst*: verified project details and links supplied in the owner's brief.
      - *The Unwritten Atlas: The Cursed Sea*: recorded in `draft` status only until repository and demo links are verified.
    * Hackathon submissions & event identities without independent proof: explicitly flagged as `pending` or `draft`.
* **Exit Gate:** Owner explicitly approves Phase 1 start and confirms brief artifacts are attached for Milestone 2 ingestion.

---

### Milestone 1 — Foundation, Tooling & Design System Tokens
* **Activities:**
  * Initialize Git repository (`git init`) and `.gitignore` (excluding `.env*` secrets).
  * Scaffold Next.js App Router (TypeScript strict, ESLint, Tailwind CSS v4).
  * Verify React 19 compatibility with `@react-three/fiber@^9`, `@react-three/drei@^10`, `three`, `motion`, and `zod`.
  * Configure `next/font/google` (`Plus Jakarta Sans`, `Instrument Serif`, `JetBrains Mono`), `@theme` variables in `globals.css`, and global `<MotionConfig reducedMotion="user">` provider.
  * Configure `next.config.ts` security headers and test harness (Vitest + Testing Library + Playwright).
* **Testable Deliverables:**
  * `npm run typecheck && npm run lint && npm run build` passes cleanly.
  * Design token preview page renders verified AA/AAA contrast ratios across light (and optional dark) polarity.

---

### Milestone 2 — Content Schema & Journey Graph Validator
* **Activities:**
  * Implement Zod schemas defined in [CONTENT_SCHEMA.md](file:///c:/developer-portfolio/docs/CONTENT_SCHEMA.md) including `publicationStatus` gating (`verified` vs `pending` / `draft`).
  * Populate `src/content/*` with verified owner records from the prior brief (*SIH Team Catalyst*, preserved education, skills, verified competitions, and historical stats baselines), keeping *The Unwritten Atlas: The Cursed Sea* in `draft` and unverified hackathon submissions/events in `pending`/`draft`.
  * Implement public filtering selectors (`getPublicProjects()`, `getPublicCompetitions()`) and graph builder (`src/lib/journey/buildGraph.ts`) merging verified edges (`skillIds`, `competitionId`, `EVOLVED_TO`) with deterministic swimlane coordinates.
  * Add `npm run validate:content` CLI check wired into CI/prebuild.
* **Testable Deliverables:**
  * Unit tests verify schema rejection on invalid dates, dangling `skillIds`, verified projects lacking URLs, or negative metrics, AND verify `draft`/`pending` entries are excluded from public selectors.
  * `npm run validate:content` exits `0`.

---

### Milestone 3 — Editorial Core & Case Study Monograph
* **Activities:**
  * Build editorial layout primitives (`MastheadNav`, `FolioSection`, asymmetric 12-col desktop grid, mobile single-column flow).
  * Build core sections using public verified selectors only: Hero editorial copy + CTAs, About & Education, Featured Projects (*SIH Team Catalyst* verified showcase; drafts excluded), `/projects` index + `/projects/[slug]` SSG case study reader, Competitions & Hackathons ledger (verified entries only), Skills Matrix (evidence-linked), Experience/Achievements/Certifications timeline, `/resume` print view + PDF download, Contact & Social block (`github`, `linkedin`, `leetcode`, `codeforces`, `geeksforgeeks`).
* **Testable Deliverables:**
  * Every verified route returns HTTP `200`, valid HTML landmarks, single `<h1>`, and zero horizontal overflow at `375px`, `768px`, `1280px`.
  * Draft/pending project and hackathon routes return `404` and do not appear in rendered HTML or `sitemap.xml`.
  * Playwright test verifies PDF download header/asset availability and case study navigation.

---

### Milestone 4 — Live Coding Platform Providers & Telemetry Ledger
* **Activities:**
  * Implement `resilientFetchWithSnapshot()` (Tier 1 Next.js cache, Tier 2 optional `@upstash/redis`, Tier 3 repo JSON snapshots).
  * Implement isolated providers:
    * `github.ts` (REST + `If-None-Match` ETag + optional server `GITHUB_TOKEN` GraphQL upgrade + 90-day disclosure).
    * `codeforces.ts` (`user.info`, `user.rating`, `user.status` with `350ms` sequential throttle).
    * `leetcode.ts` (isolated public GraphQL + circuit breaker + zero cookies).
    * `geeksforgeeks.ts` (verified manual snapshot baseline + optional guarded endpoint adapter).
  * Build `TelemetryLedger` UI with `ProvenanceBadge`, accessible Codeforces rating chart, LeetCode difficulty distribution, GitHub repo/activity list, and GFG verified manual card.
* **Testable Deliverables:**
  * Unit & mock-server integration tests simulate: `200 OK`, `304 Not Modified`, `403 Cloudflare HTML`, `429 Rate Limit`, network timeout, and malformed JSON.
  * Assert stale last-known-good snapshot is served with `status: "cached"` and zero uncaught exceptions.
  * Automated bundle inspection verifies zero tokens or upstream scraping URLs in client JS bundles.

---

### Milestone 5 — 3D Hero Specimen & Interactive Engineering Journey Map
* **Activities:**
  * Build procedural `HeroScene3D` (matte architectural lattice + wireframe accents) loaded via `next/dynamic({ ssr: false })` inside `HeroSpecimenLoader`.
  * Build high-craft `HeroSvgFallback` activated on non-WebGL contexts, `prefers-reduced-motion: reduce`, or WebGL context loss.
  * Build `EngineeringJourneyMap`:
    * Interactive desktop/tablet SVG schematic with domain/type filters, 1st-degree neighbor highlighting, and Inspector Drawer.
    * Synchronized `JourneyAccessibleList` (mobile default + keyboard-accessible toggle).
* **Testable Deliverables:**
  * Playwright tests verify:
    1. Hero text paints cleanly when WebGL is disabled/unavailable and fallback SVG renders inside exact container height (`CLS <= 0.05`).
    2. Journey Map works via keyboard (`Tab`, `Enter`, `Escape`) in both Schematic and List modes without focus traps.
    3. Toggling `prefers-reduced-motion: reduce` suppresses 3D rotation and positional motion.

---

### Milestone 6 — Production Hardening, Audits & Deployment
* **Activities:**
  * Configure `/sitemap.ts`, `/robots.ts`, canonical URLs, dynamic/static Open Graph images, and JSON-LD `Person` structured data.
  * Run Lighthouse (Mobile & Desktop) + Axe accessibility scan (`@axe-core/playwright`) + bundle size check (`@next/bundle-analyzer`).
  * Deploy to Vercel Preview, configure server-only env vars (`GITHUB_TOKEN`, optional `UPSTASH_REDIS_*`), verify live endpoints and snapshot fallback behavior, then promote to Production.
* **Exit Gate:** 100% completion of [QUALITY_CHECKLIST.md](file:///c:/developer-portfolio/docs/QUALITY_CHECKLIST.md).
