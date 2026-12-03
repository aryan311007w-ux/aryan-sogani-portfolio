# Phased Development Roadmap: Developer HQ

**Precondition:** Implementation begins **only after** the product owner approves the specifications in `docs/` and supplies verified personal content inputs (or approves unconfigured schema scaffolding prior to final content injection).

---

## Phase Overview

| Phase | Milestone Name | Primary Focus | Key Verification Gate |
| :--- | :--- | :--- | :--- |
| **M0** | **Design Approval & Content Intake** | Owner sign-off on Direction A + intake of verified bio, handles, projects, competitions, résumé PDF. | Signed-off design choice + raw owner asset inventory complete. |
| **M1** | **Foundation, Tooling & Design Tokens** | Git init, Next.js App Router + TypeScript + Tailwind v4 `@theme`, fonts, MotionConfig, `node:test` + Testing Library + `jsdom` + Playwright harness. | Clean `npm run build`, lint, typecheck, and `react@19.3.1` R3F-ready baseline (3D packages deferred to M5). |
| **M2** | **Content Schema & Referential Validator** | Zod schemas (`src/lib/schemas`), structured `src/content/*` modules, résumé PDF check, `buildGraph.ts` engine. | `validate:content` and `node:test` suites pass with 100% foreign-key integrity and draft/pending gating. |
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
  * Preserved owner brief records: Aryan Sogani profile, IIIT Pune B.Tech ECE (2025–2029, CGPA 8.45/10), categorized skills (without adding website stack TypeScript), verified and draft/pending competition records, November 30, 2026 historical coding baselines, bio, email, and `public/files/aryan-sogani-resume.pdf`.
  * Initial project inputs:
    - *SIH Team Catalyst* (`Societal Innovation Collaboration Portal`): verified team project record with documented personal contributions and links.
    - *The Unwritten Atlas: The Cursed Sea*: recorded in `draft` status only until repository and live demo links are verified.
  * Unverified / unconfirmed hackathon & coding competition records (*haX baby*, *CodeQuezt*, *UnsaidTalks*): flagged strictly as `draft` or `pending`.
* **Exit Gate:** Owner explicitly approves Phase 1 start and confirms brief artifacts are attached for Milestone 2 ingestion.

---

### Milestone 1 — Foundation, Tooling & Design System Tokens
* **Activities:**
  * Initialize Git repository (`git init`) and `.gitignore` (excluding `.env*` secrets and generated artifacts).
  * Scaffold Next.js App Router (TypeScript strict, ESLint, Tailwind CSS v4).
  * Pin `react@~19.3.1` (`<19.4`) for React Three Fiber v9 readiness while deferring `three`, `@types/three`, `@react-three/fiber`, and `@react-three/drei` installation until Milestone 5.
  * Configure `next/font/google` (`Plus Jakarta Sans`, `Instrument Serif`, `JetBrains Mono`), `@theme` variables in `globals.css` (`--accent-primary: #c43b12`, `--accent-signal: #d9481e`), and global `<MotionConfig reducedMotion="user">` provider.
  * Configure `next.config.ts` security headers and approved test harness: Node.js built-in `node:test`, `node:assert/strict`, `tsx --test`, Testing Library, `jsdom`, and Playwright (no Vite or Vitest).
* **Testable Deliverables:**
  * `npm run typecheck && npm run lint && npm run build` passes cleanly.
  * Design token preview page renders verified AA/AAA contrast ratios across light (and optional dark) polarity.

---

### Milestone 2 — Content Schema & Journey Graph Validator
* **Activities:**
  * Update Zod schemas defined in [CONTENT_SCHEMA.md](file:///c:/developer-portfolio/docs/CONTENT_SCHEMA.md) including `publicationStatus` gating (`verified` vs `pending` / `draft`), team vs individual ownership, and explicit 6-tier data provenance metadata.
  * Populate `src/content/*` with verified owner records (*SIH Team Catalyst* team contributions & links, education, categorized skills, competition records, and November 30, 2026 historical stats baselines), keeping *The Unwritten Atlas: The Cursed Sea*, *haX baby*, and *CodeQuezt* in `draft`, and *UnsaidTalks* in `pending`.
  * Verify `public/files/aryan-sogani-resume.pdf` exists and is a valid PDF, and attach its metadata without altering the file.
  * Implement public filtering selectors (`getPublicProjects()`, `getPublicCompetitions()`, `getCompletedAchievements()`) and graph builder (`src/lib/journey/buildGraph.ts`) producing deterministic nodes/edges with zero dangling references and zero leaked draft nodes.
  * Wire `validatePortfolioDataset()` and résumé asset validation into `npm run validate:content`.
* **Testable Deliverables:**
  * `node:test` + `node:assert/strict` suites (`npm test`) verify all 15 required schema, provenance, publication-gating, résumé-asset, and Journey Graph determinism checks.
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
  * Install 3D dependencies (`three`, `@types/three`, `@react-three/fiber@^9`, `@react-three/drei@^10`) deferred from M1 and verify clean React `19.3.1` build compatibility.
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
