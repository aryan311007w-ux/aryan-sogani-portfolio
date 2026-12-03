# Quality, Performance & Release Checklist: Developer HQ

Every item below MUST pass verification prior to merging production releases.

---

## 1. Visual Craft & Anti-Template Integrity
- [ ] **Visual Coherence:** Typography, hairline rules, spacing rhythm, and Signal Vermilion accent strictly match the approved [DESIGN_DIRECTION.md](file:///c:/developer-portfolio/docs/DESIGN_DIRECTION.md) system.
- [ ] **Editorial Discipline:** No generic glowing gradients, glassmorphic card overload, fake terminal cursors, or arbitrary skill progress bars (`90% React`).
- [ ] **Restrained 3D Usage:** Only one purposeful 3D hero scene exists on the site; rest of UI relies on crisp typography, schematics, and tabular data.
- [ ] **Consistent Dark/Light Contrast (if dual polarity enabled):** Both themes pass contrast thresholds cleanly with zero unstyled elements.

---

## 2. Data Integrity, Honesty & Schema Validation
- [ ] **Zero Fabricated Metrics:** Every number, project, internship, certification, and hackathon placement is verified by the portfolio owner and preserved accurately from the owner's brief.
- [ ] **Publication Gating Verified:**
  - [ ] *SIH Team Catalyst* (`Societal Innovation Collaboration Portal`) renders as a **team project** with documented personal contributions and verified links.
  - [ ] *The Unwritten Atlas: The Cursed Sea*, *haX baby*, and *CodeQuezt* (categorized as `coding-competition`, not hackathon) remain in `draft` status (excluded from public selectors, routes, Journey Graph, and `sitemap.xml`) until verified.
  - [ ] *UnsaidTalks* (`AI-Powered Career Development Hackathon`) remains in `pending` status and never renders as a completed submission or achievement.
- [ ] **Data Provenance Verified:** Six-tier source distinction (`owner-supplied`, `resume-supported`, `verified-public-link`, `historical-snapshot`, `pending-verification`, `draft`) accurately separates résumé-supported claims (e.g., CORTEX 2026) from publicly verified URLs and historical baselines (`2026-11-30`).
- [ ] **Verified Profile Links Exactness:**
  - [ ] GitHub links to `https://github.com/aryan311007w-ux` (`aryan311007w-ux`)
  - [ ] LinkedIn links to `https://www.linkedin.com/in/aryan-jain-361a5b380/`
  - [ ] LeetCode links to `https://leetcode.com/u/whitegalaxy4746/` (`whitegalaxy4746`)
  - [ ] Codeforces links to `https://codeforces.com/profile/aryan311007w` (`aryan311007w`)
  - [ ] GeeksforGeeks links to `https://www.geeksforgeeks.org/profile/aryan31d2xk` (`aryan31d2xk`)
- [ ] **Schema Gate Green:** `npm run validate:content` passes with zero Zod errors and zero dangling foreign keys across `projects`, `skills`, `competitions`, `experience`, and `journey-graph`.
- [ ] **Provenance Always Visible:** GitHub, LeetCode, Codeforces, and GeeksforGeeks panels each display:
  - [ ] Freshness badge (`LIVE`, `CACHED SNAPSHOT`, `VERIFIED MANUAL`, `HISTORICAL BASELINE`, or `UNAVAILABLE`).
  - [ ] Last synchronization / verification timestamp.
  - [ ] Explicit scope note (e.g., GitHub REST 90-day event window when `GITHUB_TOKEN` is absent).
  - [ ] Clickable link to the authentic external public profile.
- [ ] **GeeksforGeeks Honesty Check:** Never fakes live scraping success; clearly displays `Verified Manual Snapshot` + verification timestamp when in manual mode.

---

## 3. Security & Secrets Hygiene
- [ ] **Zero Client Secrets:** Verified via build output inspection that `GITHUB_TOKEN`, `UPSTASH_REDIS_REST_TOKEN`, `REVALIDATION_SECRET`, and `GFG_ENDPOINT_URL` never appear in `.next/static/` browser chunks.
- [ ] **No LeetCode Credentials:** Provider performs unauthenticated public GraphQL queries only; no `LEETCODE_SESSION` or `csrftoken` anywhere in codebase.
- [ ] **Git Hygiene:** `.env.local` and credential files are gitignored; `.env.example` contains placeholder keys only.
- [ ] **HTTP Security Headers:** `CSP`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` verified in response headers.

---

## 4. API Resilience & Fallback Verification
- [ ] **Timeout Protection:** All outbound provider `fetch()` calls enforce `AbortController` timeouts (`<= 5s`).
- [ ] **Rate-Limit Etiquette:**
  - [ ] GitHub sends `If-None-Match` ETag headers and treats `304` cleanly.
  - [ ] Codeforces enforces sequential throttled requests (`>= 300ms` spacing) and checks `data.status === "OK"`.
  - [ ] LeetCode trips short-term circuit breaker on `403`/`429`/HTML response.
- [ ] **Failure Simulation Passed:** Automated tests confirm all 4 providers gracefully fall back to retained snapshot / manual data without throwing HTTP `500` or blanking sections.

---

## 5. Performance & Core Web Vitals (Mobile & Desktop)
- [ ] **LCP <= 2.2s** (Desktop & Moto G / Mobile 4G simulation via Lighthouse).
- [ ] **CLS <= 0.05** (Hero 3D container, telemetry charts, and Journey Map reserve explicit dimensions prior to hydration).
- [ ] **INP <= 150ms** (Tab switching, project filtering, and Journey Map node selection remain snappy).
- [ ] **Bundle Discipline:** Initial JS route chunk excludes Three.js/R3F (`HeroScene3D` splits into a separate lazy-loaded chunk).
- [ ] **Fonts & Assets:** `next/font` self-hosts fonts with `display: swap`; images use `next/image` with explicit dimensions.

---

## 6. Accessibility (WCAG 2.2 AA) & Progressive Enhancement
- [ ] **Automated Axe Audit:** Zero critical or serious violations across `/`, `/projects`, `/projects/[slug]`, `/journey`, and `/resume`.
- [ ] **Keyboard Navigation:** Full site (including Navigation, Telemetry tabs, Journey Map Inspector Drawer, and modal/drawer `Escape` dismissal) operable via keyboard alone with visible focus-visible outlines.
- [ ] **Reduced Motion:** Enabling `prefers-reduced-motion: reduce` stops continuous 3D auto-rotation, disables parallax/scroll translates, and keeps all content crisp.
- [ ] **Non-WebGL & No-Animation Fallback:**
  - [ ] Disabling WebGL renders `HeroSvgFallback` cleanly with zero console crashes.
  - [ ] Blocking/failing JS animations keeps 100% of text, case studies, links, and résumé download visible (`opacity: 1`).
- [ ] **Chart & Graph Accessibility:** Codeforces rating history, LeetCode breakdown, and Engineering Journey Map provide keyboard-navigable / screen-reader tabular or list equivalents.

---

## 7. Responsive Layout, SEO & Deployment Readiness
- [ ] **Viewport QA:** Visually verified at `375x812` (mobile), `768x1024` (tablet), `1280x800` (laptop), and `1440x900` (desktop) with zero horizontal scroll (`scrollWidth <= innerWidth`).
- [ ] **Résumé Asset:** `/files/aryan-sogani-resume.pdf` exists on disk as a valid readable PDF (`%PDF-` header / `%%EOF`), remains unmodified, and downloads cleanly with `Download Résumé`; `/resume` prints cleanly to A4/Letter via `@media print`.
- [ ] **SEO & Sharing:** Valid `<title>`, `<meta description>`, canonical links, Open Graph image previews, `robots.txt`, `sitemap.xml`, and JSON-LD `Person` metadata verified.
- [ ] **License Compliance:** Third-party packages, fonts, and any inspiration patterns verified under permissive licenses (MIT/Apache-2.0/SIL OFL); zero unattributed code copying.

---

## 8. Browser & Runtime QA Notes
- **External Browser-Extension Hydration Warning (`cz-shortcut-listen="true"` on `<body>`):** Documented as an external development-browser extension issue (injected by ColorZilla before React hydration). [layout.tsx](file:///c:/developer-portfolio/src/app/layout.tsx) emits `<body className="flex min-h-dvh flex-col bg-canvas text-ink">` with no `cz-shortcut-listen` attribute and intentionally omits `suppressHydrationWarning` on `<body>` (`suppressHydrationWarning` is scoped solely to `<html>` for `ThemeProvider`'s `.dark` class). Verification against live `next dev` in clean, extension-free Playwright Chromium (`1440x900`, `390x844`, and dark-polarity reload across `/`, `/projects`, `/projects/societal-innovation-collaboration-portal`, and `/resume`) confirmed zero hydration mismatch warnings and zero console/page errors. Reproduce or audit hydration warnings in an extension-free / incognito browser context rather than suppressing `<body>` warnings.
