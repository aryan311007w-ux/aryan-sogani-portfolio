# Product Requirements Document (PRD): Developer HQ

**Document Status:** Discovery & Architecture Specification (Pre-Implementation — Revision 2)  
**Target Workspace:** `c:\developer-portfolio`  
**Owner Profile Baseline (Verified URLs Supplied):**
- **GitHub:** `https://github.com/aryan311007w-ux` (`aryan311007w-ux`)
- **LinkedIn:** `https://www.linkedin.com/in/aryan-jain-361a5b380/` (`aryan-jain-361a5b380`)
- **LeetCode:** `https://leetcode.com/u/whitegalaxy4746/` (`whitegalaxy4746`)
- **Codeforces:** `https://codeforces.com/profile/aryan311007w` (`aryan311007w`)
- **GeeksforGeeks:** `https://www.geeksforgeeks.org/profile/aryan31d2xk` (`aryan31d2xk`)

**Environment Baseline (Inspected 2026-12-03):** Empty workspace directory (`git` uninitialized), Windows 11 (`NT 10.0.26200.0`), Node.js `v24.19.0`, npm `11.17.0`, Git `2.55.0`.  
**Constraint Notice:** This PRD defines product scope, verified external profile endpoints, and structural rules without inventing personal biographical details, project links, statistical counts, or competition results. Where the owner referenced an earlier external content brief (education, skills, competition records, historical statistics, and *SIH Team Catalyst* verified links), those exact records must be re-supplied into this workspace prior to Milestone 2 population.

---

## 1. Product Vision & Positioning

**Developer HQ** is a bespoke, editorial-grade personal software engineering portfolio designed to function simultaneously as:

1. **An Architectural Monograph:** Presenting deep engineering case studies, systems decisions, and trade-offs rather than superficial card grids.
2. **A Verifiable Engineering Ledger:** Consolidating live and cached telemetry from GitHub, LeetCode, Codeforces, and GeeksforGeeks with transparent provenance, timestamps, and honest fallbacks.
3. **An Interactive Systems Artifact:** Featuring one purposeful, lazy-loaded 3D focal experience and an interactive **Engineering Journey Map** linking skills, projects, competitions, and milestones.

### What Developer HQ Must NOT Be
- Not a generic dark-mode SaaS landing page or neon-cyberpunk template.
- Not an unverified showcase containing fabricated numbers, inflated percentages, or broken API widgets.
- Not a heavy WebGL gimmick where 3D assets delay First Contentful Paint or obscure readable engineering evidence.

---

## 2. Target Audience & User Jobs-to-be-Done

| Persona | Primary Goal | Key Evaluation Signals |
| :--- | :--- | :--- |
| **Engineering Hiring Managers & Staff Engineers** | Assess architectural judgment, code rigor, and production ownership in 2–5 minutes. | Case study depth (problem, constraints, architecture, outcome), live repo links, clean stack taxonomy, verifiable timeline. |
| **Technical Recruiters** | Verify credentials, education, graduation/availability, experience, and résumé fit within 60 seconds. | Clear above-the-fold identity, scannable résumé PDF download, concise role/education summary, frictionless contact links. |
| **Hackathon Teammates & Competitive Peers** | Validate algorithmic problem-solving depth and competitive track record. | Codeforces rating curve, LeetCode problem distribution, verified hackathon placements with links/artifacts. |
| **Open-Source Maintainers & Founders** | Evaluate active building cadence and technical communication quality. | Recent GitHub repositories, languages, contribution telemetry, thoughtful technical writing. |

---

## 3. Core Functional Scope (14 Required Capabilities)

| ID | Capability | Functional Requirements | Priority |
| :--- | :--- | :--- | :--- |
| **FR-01** | **Personal Intro & Custom Hero** | Editorial masthead with role positioning, concise engineering thesis, primary CTAs (Explore Work, Journey Map, Download Résumé), and one art-directed 3D focal object with non-WebGL fallback. | P0 |
| **FR-02** | **About & Education** | Narrative bio, engineering philosophy, academic degree(s), coursework/honors, and location/availability metadata sourced from schema. | P0 |
| **FR-03** | **GitHub Telemetry & Repositories** | Public profile metrics, pinned/featured repositories with stars/forks/primary language, recent public activity feed (up to 90-day REST limit unless `GITHUB_TOKEN` enables GraphQL calendar). | P0 |
| **FR-04** | **LeetCode Profile & Problem Stats** | Solved counts by difficulty (`All`, `Easy`, `Medium`, `Hard`), acceptance/submission summaries, active streak/calendar, and optional contest rating via isolated GraphQL provider. | P0 |
| **FR-05** | **Codeforces Rating & Submissions** | Current & max rating/rank, interactive rating progression chart across contests, and recent verified submission history via official Codeforces REST API. | P0 |
| **FR-06** | **GeeksforGeeks Stats + Honest Fallback** | Standardized provider contract supporting optional live adapter plus a **verified manual fallback** displaying explicit verification date and badge when live retrieval is unavailable/disabled. | P0 |
| **FR-07** | **Project Case Studies** | Indexable project directory (filterable by domain/tech) + dedicated `/projects/[slug]` deep-dive pages with problem statement, architecture diagram/notes, engineering trade-offs, live demo links, and GitHub links. Only `verified` projects publish publicly (*SIH Team Catalyst* once supplied details are ingested); `draft` projects (*The Unwritten Atlas: The Cursed Sea*) remain unpublished until repository and demo links are verified. | P0 |
| **FR-08** | **Hackathons & Competitions** | Chronological ledger of verified hackathons and algorithmic contests displaying verified placement/award, team role, problem built, and external proof links. Unverified hackathon submissions and event identities MUST remain in `pending`/`draft` status and stay excluded from public UI routes. | P0 |
| **FR-09** | **Skills & Technologies** | Structured capability matrix grouped by architectural layer (Languages, Frontend/3D, Backend/Data, Infra/Tooling) cross-linked to projects and the Journey Map. | P0 |
| **FR-10** | **Experience, Achievements & Certifications** | Timeline of internships/roles, notable engineering honors, and verifiable certifications with issuer, credential ID/URL, and issue date. | P0 |
| **FR-11** | **Résumé Download** | Dedicated one-click PDF résumé download (`/resume.pdf` or versioned asset) plus optional structured `/resume` print-friendly preview route. | P0 |
| **FR-12** | **Contact & Social Links** | Direct mailto/copy-email interaction, GitHub, LinkedIn, Codeforces, LeetCode, X/portfolio links, plus optional lightweight validated contact form (or zero-backend resilient mail flow). | P0 |
| **FR-13** | **Interactive Engineering Journey Map** | Signature interactive graph connecting skills ↔ projects ↔ competitions ↔ achievements/experience with filtering, node inspection, and keyboard-accessible list fallback. | P0 |
| **FR-14** | **Responsive, Accessible, High-Performance Delivery** | Mobile-first responsive grid, WCAG 2.2 AA compliance, `prefers-reduced-motion` support, SEO metadata/OG tags/JSON-LD, and strict performance budgets. | P0 |

---

## 4. Non-Functional Requirements & Guardrails

### 4.1 Data Integrity, Publication Gating & Honesty Policy
- **Zero Fabrication Rule:** No dummy statistics, synthetic commit graphs, or placeholder achievements may appear in production builds.
- **Draft / Pending Isolation Rule:** Projects in `draft` status (including *The Unwritten Atlas: The Cursed Sea* until repository and demo URLs are verified) and hackathon submissions/event identities in `pending` or `draft` status MUST NOT be rendered on public production routes, `sitemap.xml`, or JSON-LD metadata.
- **Historical Brief Preservation Rule:** Verified education, skills, competition records, and historical statistics supplied in the owner's content brief MUST be preserved as baseline records/snapshots alongside live API synchronization.
- **Explicit Provenance:** Every external metric widget MUST render:
  - Source platform name and clickable link to the verified public profile (`aryan311007w-ux`, `whitegalaxy4746`, `aryan311007w`, `aryan31d2xk`).
  - Synchronization timestamp (`Last synced: <ISO / relative timestamp>`).
  - Data freshness state badge (`Live Synced`, `Cached Snapshot`, `Verified Manual`, or `Historical Baseline`).
- **Graceful Degradation:** When an upstream API fails, times out, or hits rate limits, the system MUST serve the last validated/historical snapshot and indicate stale/cached status rather than crashing or showing `0`.

### 4.2 Security & Secrets Hygiene
- Zero API keys, personal access tokens, session cookies, or private credentials in client bundles (`NEXT_PUBLIC_*` MUST NOT hold secrets).
- LeetCode integration MUST NOT require or store authentication cookies (`LEETCODE_SESSION`, `csrftoken`).
- All external fetches execute server-side (Server Components / Route Handlers / build-time sync scripts) with Zod schema validation and outbound request timeouts.
- Security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) configured via `next.config.ts`.

### 4.3 Performance & Motion Budgets
- **Core Web Vitals Targets (Mobile & Desktop):**
  - LCP <= 2.2s (hero text and layout shell MUST paint before 3D bundle downloads).
  - CLS <= 0.05 (all dynamic regions, images, and 3D canvas containers reserve explicit aspect ratios/heights).
  - INP <= 150ms.
  - Initial JS route payload (excluding lazy-loaded 3D chunk) <= 130 KB gzipped target.
- **3D & Animation Policy:**
  - Single purposeful 3D hero scene, dynamically imported (`ssr: false`) and intersection/idle-deferred on capable devices.
  - Full WebGL capability check + ErrorBoundary + static high-craft SVG/CSS architectural fallback.
  - Global `<MotionConfig reducedMotion="user">` respecting OS accessibility preferences.
  - All primary content remains 100% readable if JavaScript animations fail or are disabled.

### 4.4 Content Manageability
- All portfolio content (bio, projects, competitions, skills, certifications, Journey Map topology, and manual fallbacks) MUST reside in structured, version-controlled TypeScript/MDX/JSON modules validated at build time with Zod so adding or editing entries requires zero UI component edits.

---

## 5. Technology Stack Specification

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router, latest stable 16.x / React 19) | Server Components for zero-secret API orchestration, built-in Data Cache / ISR (`use cache` / `revalidate`), static case study generation, SEO Metadata API. |
| **Language** | TypeScript (strict mode) | End-to-end type safety across content schemas, normalized provider DTOs, and UI props. |
| **Styling** | Tailwind CSS v4 (CSS-first `@theme`) | Zero-runtime utility styling paired with semantic CSS custom properties for typography, spacing rhythm, and editorial grid tokens. |
| **3D Graphics** | Three.js + React Three Fiber v9 (`@react-three/fiber`, `@react-three/drei`) | React 19 compatible declarative 3D scene isolated inside a lazy-loaded client boundary. |
| **Motion** | Motion for React (`motion/react`) | Declarative micro-transitions, layout animations, and native `MotionConfig reducedMotion="user"`. |
| **GSAP Policy** | Deferred / Optional | Excluded from initial install; permitted only if a specific pinned/scrubbed timeline cannot be cleanly expressed with Motion or CSS. |
| **Validation** | Zod | Strict runtime validation of external API responses, environment variables, and local content collections. |
| **Persistence (Optional)** | Upstash Redis (`@upstash/redis` via Vercel Marketplace) + Committed JSON Snapshots | Cross-instance serverless last-known-good retention (`@vercel/kv` is deprecated/EOL), backed by repo-committed fallback snapshots so cold deploys remain resilient with zero external DB required. |
| **Hosting** | Vercel | Native Next.js App Router runtime, Edge/CDN caching, environment variable isolation, preview deployments. |

---

## 6. Consolidated Risk Summary (Product Level)

| Risk | Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| **Unofficial LeetCode GraphQL / GFG changes or Cloudflare blocks** | Missing or broken competitive stats. | Strict provider isolation, short fetch timeouts, stale-if-error retention, and verified manual fallback schema for GFG. |
| **Unauthenticated GitHub REST limits (60 req/hr/IP)** | Rate-limit `403`/`429` errors under Vercel shared egress or spikes. | Conditional requests (`ETag` / `If-None-Match`), long server-side cache TTLs, optional server-only `GITHUB_TOKEN`, and snapshot fallback. |
| **Heavy Three.js bundle degrading mobile LCP/battery** | Poor Core Web Vitals and janky mobile UX. | Single lightweight procedural 3D geometry (no multi-megabyte GLTFs), `next/dynamic` lazy load, reduced-motion / low-power fallback. |
| **Empty/missing prior brief artifacts in local workspace** | Supplied *SIH Team Catalyst* links, education, skills, competitions, and historical stats are absent from this fresh workspace. | Enforce Milestone 0/2 intake gate to ingest the owner's prior brief verbatim before building `src/content/*`; never invent missing fields or links. |

---

## 7. Approval Gate

Implementation (package installation, scaffolding, and UI coding) MUST NOT begin until the product owner reviews and approves:
1. Recommended visual direction in [DESIGN_DIRECTION.md](file:///c:/developer-portfolio/docs/DESIGN_DIRECTION.md).
2. System & Journey Map architecture in [ARCHITECTURE.md](file:///c:/developer-portfolio/docs/ARCHITECTURE.md).
3. Data schemas & provider fallback contracts in [CONTENT_SCHEMA.md](file:///c:/developer-portfolio/docs/CONTENT_SCHEMA.md) and [INTEGRATION_PLAN.md](file:///c:/developer-portfolio/docs/INTEGRATION_PLAN.md).
