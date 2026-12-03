# Statistics Provider Integration Plan & Risk Register

**Scope:** Architecture for live, cached, historical-baseline, and fallback coding-platform integrations across **GitHub**, **Codeforces**, **LeetCode**, and **GeeksforGeeks**, adhering strictly to zero-secret browser hygiene and zero-fabrication integrity rules.

### Configured Target Profiles (Verified)
| Platform | Username / Handle | Canonical Profile URL | Integration Mode |
| :--- | :--- | :--- | :--- |
| **GitHub** | `aryan311007w-ux` | `https://github.com/aryan311007w-ux` | Public REST API (+ optional server `GITHUB_TOKEN` GraphQL upgrade) |
| **LeetCode** | `whitegalaxy4746` | `https://leetcode.com/u/whitegalaxy4746/` | Unauthenticated Public GraphQL + Snapshot Fallback |
| **Codeforces** | `aryan311007w` | `https://codeforces.com/profile/aryan311007w` | Official Public REST API (`350ms` throttled) + Snapshot Fallback |
| **GeeksforGeeks** | `aryan31d2xk` | `https://www.geeksforgeeks.org/profile/aryan31d2xk` | Verified Manual Snapshot (Baseline) + Optional Guarded Adapter |
| **LinkedIn** *(Social Link)* | `aryan-jain-361a5b380` | `https://www.linkedin.com/in/aryan-jain-361a5b380/` | Static Profile & JSON-LD `sameAs` Link (No scraping) |

---

## 1. Unified Provider Contract (`src/lib/providers/types.ts`)

Every platform module implements a shared `StatsProvider<T>` contract returning a normalized `ProviderEnvelope<T>`:

```ts
export type ProviderId = "github" | "leetcode" | "codeforces" | "geeksforgeeks";

export type DataFreshnessStatus =
  | "live"                // Freshly fetched within TTL and Zod-validated
  | "cached"              // Served from retained last-known-good cache/snapshot after upstream error or rate-limit
  | "manual"              // Owner-verified manual fallback record (primary path for GFG)
  | "historical-baseline" // Preserved historical snapshot from owner's verified brief
  | "unavailable";        // Upstream failed AND no validated cached/manual snapshot exists yet

export interface ProviderEnvelope<T> {
  provider: ProviderId;
  status: DataFreshnessStatus;
  syncedAt: string | null;       // ISO-8601 UTC timestamp of data validity
  nextRefreshAt: string | null;  // Expected TTL expiry timestamp
  profileUrl: string;
  sourceLabel: string;           // e.g., "GitHub REST API v3", "Official Codeforces API"
  coverageNote: string;          // Explicit scope disclosure (e.g., "Recent 90-day public events")
  data: T | null;
  diagnostics?: {
    degraded: boolean;
    reason?: string;             // Sanitized server error class (never leaks URLs/tokens)
  };
}

export interface StatsProvider<T> {
  readonly id: ProviderId;
  fetchLatest(): Promise<ProviderEnvelope<T>>;
}
```

### Mandatory UI Rendering Rule
Every telemetry panel consuming `ProviderEnvelope<T>` MUST render:
1. A visible **Provenance Badge** (`LIVE`, `CACHED SNAPSHOT`, `VERIFIED MANUAL`, `HISTORICAL BASELINE`, or `UNAVAILABLE`).
2. Human-readable **Sync Timestamp** (`Last synced: YYYY-MM-DD HH:mm UTC`) plus `coverageNote`.
3. Direct external link to the public profile so visitors can independently verify metrics.

---

## 2. Multi-Tier Caching & Last-Known-Good Retention

Because Vercel serverless functions are ephemeral and CDN edges may evict cold entries, relying solely on in-memory variables is unsafe. The `resilientFetchWithSnapshot()` helper orchestrates three tiers:

```text
Request ─▶ [Tier 1: Next.js Data Cache ('use cache' / revalidate)]
               │ (stale or miss)
               ▼
           Upstream Fetch (AbortController timeout + ETag If-None-Match)
               ├─▶ 200 OK + Zod valid ──▶ Write Tier 1 + Tier 2 (Optional Upstash Redis) ─▶ Return ("live")
               ├─▶ 304 Not Modified   ──▶ Refresh TTL on Tier 2 payload                   ─▶ Return ("live")
               └─▶ Error / 429 / Timeout / Zod Invalid
                       │
                       ▼
           [Tier 2: Persistent Store (@upstash/redis, if configured)]
                       ├─▶ Hit ──▶ Return last-known-good ("cached", degraded: true)
                       └─▶ Miss
                               │
                               ▼
           [Tier 3: Repo Snapshot / Manual JSON (data/snapshots/* or data/manual/*)]
                               ├─▶ Valid file ──▶ Return ("cached" or "manual")
                               └─▶ Absent     ──▶ Return ("unavailable", data: null)
```

*Note on Persistence SDK:* `@vercel/kv` has reached End-of-Life. If persistent cross-region caching is provisioned on Vercel Marketplace, use `@upstash/redis` via server-only `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. When Redis env vars are unset, Tier 1 + Tier 3 still operate safely without external dependencies.

### Scheduled Snapshot Refresh (Optional Enhancement)
A lightweight GitHub Actions cron workflow (`.github/workflows/sync-snapshots.yml`, running every 24h) can optionally run a server-side script to refresh `data/snapshots/*.snapshot.json` (except manual GFG unless configured) and trigger `POST /api/revalidate`, guaranteeing committed backups never grow months out of date.

---

## 3. Platform-by-Platform Technical Specifications

### 3.1 GitHub (`src/lib/providers/github.ts`)
* **Primary Interface:** Official GitHub REST API (`https://api.github.com`, `Accept: application/vnd.github+json`, `X-GitHub-Api-Version: 2022-11-28`) targeting handle `aryan311007w-ux`.
* **Endpoints Used:**
  1. `GET /users/{username}` — profile stats (`public_repos`, `followers`, `following`, `created_at`).
  2. `GET /users/{username}/repos?type=owner&sort=pushed&per_page=100` — owned repositories (filtered excluding forks optionally, aggregated by stars, forks, top languages, and pinned/featured alignment).
  3. `GET /users/{username}/events/public?per_page=100` — recent public commits/PRs/issues timeline.
* **Rate Limits & ETag Strategy:**
  * Unauthenticated limit: **60 requests / hour / IP**.
  * **ETag Conditional Requests:** Persist each endpoint's `ETag` header alongside cached JSON; send `If-None-Match`. GitHub returns `304 Not Modified` when unchanged, which **does not consume rate-limit quota**.
  * Optional Server Token: Reading `process.env.GITHUB_TOKEN` (strictly server-only, read-only public scope) raises rate limits to **5,000 req/hr** AND optionally enables `POST https://api.github.com/graphql` (`user.contributionsCollection`) for a full 365-day contribution heatmap.
* **Honesty Constraint (Critical):**
  * GitHub's unauthenticated REST `/events/public` endpoint strictly caps history at the **most recent 300 events or 90 days**.
  * If `GITHUB_TOKEN` is NOT configured, the UI MUST render a **90-Day Public Event Cadence** visualization and explicitly state `"Source: GitHub Public REST API (last 90 days / 300 events)"` rather than impersonating a full-year GraphQL contribution graph.
* **Cache TTL:** `3600s` (1 hour), `4.5s` per-request timeout.

---

### 3.2 Codeforces (`src/lib/providers/codeforces.ts`)
* **Primary Interface:** Official Codeforces Public REST API (`https://codeforces.com/api/`) targeting handle `aryan311007w`. Anonymous GET requests; no API key needed for public user data.
* **Endpoints Used:**
  1. `GET /user.info?handles={handle}` -> `rating`, `maxRating`, `rank`, `maxRank`, `contribution`.
  2. `GET /user.rating?handle={handle}` -> complete contest rating change array (`contestId`, `contestName`, `rank`, `oldRating`, `newRating`, `ratingUpdateTimeSeconds`).
  3. `GET /user.status?handle={handle}&from=1&count=200` -> recent submissions for verdict distribution (`OK`, `WRONG_ANSWER`, `TIME_LIMIT_EXCEEDED`, etc.), languages, and unique solved problem count within sample (or full history cached infrequently).
* **Rate Limits & Throttling:**
  * Codeforces enforces **max 5 requests per second** globally per IP and returns `{ "status": "FAILED", "comment": "Call limit exceeded" }` or temporary blocks on bursts.
  * **Implementation Rule:** Execute the 3 endpoint calls **sequentially with a 350ms throttle delay** inside a server-side coalesced fetch lock (never unthrottled `Promise.all`) so concurrent page requests share one in-flight promise.
* **Validation:** Assert HTTP `200`, JSON `status === "OK"`, and Zod shape validation before overwriting cached snapshot.
* **Cache TTL:** `7200s` (2 hours; contest ratings update infrequently), `5s` request timeout.

---

### 3.3 LeetCode (`src/lib/providers/leetcode.ts`)
* **Interface Status:** **Unofficial** public GraphQL endpoint (`POST https://leetcode.com/graphql`) targeting handle `whitegalaxy4746` (`https://leetcode.com/u/whitegalaxy4746/`). Subject to undocumented schema edits and Cloudflare bot defenses.
* **Security Constraint:** **NEVER** require, accept, or store `LEETCODE_SESSION`, `csrftoken`, or account login credentials. Query strictly public profile fields.
* **Isolated GraphQL Operations:**
  1. `matchedUser(username)`: `username`, `profile { ranking, reputation, starRating }`, `submitStatsGlobal { acSubmissionNum { difficulty, count, submissions } }`, `userCalendar(year)` (`activeYears`, `streak`, `totalActiveDays`, `submissionCalendar`), `recentAcSubmissionList(limit: 15)`.
  2. `userContestRanking(username)`: `attendedContestsCount`, `rating`, `globalRanking`, `totalParticipants`, `topPercentage`.
* **Resilience & Anti-Fragility Rules:**
  * Isolate query strings and response mappers completely inside `src/lib/providers/leetcode.ts`.
  * Set `Content-Type: application/json`, `Referer: https://leetcode.com`, and standard `User-Agent` header; wrap in `4.5s` `AbortController`.
  * Handle partial nulls gracefully (e.g., `userContestRanking` returns `null` if user has never joined a rated contest).
  * On Cloudflare challenge (`403`, HTML response instead of JSON, or `429`), short-circuit immediately to retained snapshot (`status: "cached"`) and set a temporary circuit-breaker cooldown (`30 minutes`) to avoid hammering upstream.
* **Cache TTL:** `21600s` (6 hours).

---

### 3.4 GeeksforGeeks (`src/lib/providers/geeksforgeeks.ts`)
* **Target Profile:** `https://www.geeksforgeeks.org/profile/aryan31d2xk` (Handle: `aryan31d2xk`).
* **Interface Status:** **No official public REST API exists.** Community wrappers (hosted on Render/Vercel) and raw HTML scrapers break frequently due to GFG DOM changes, internal XHR shifts, Cloudflare/anti-bot challenges, and Terms of Service restrictions.
* **Architecture Decision:** Treat **Verified Manual Snapshot** (`data/manual/geeksforgeeks.json`)—seeded with any verified historical statistics preserved from the owner's content brief—as the **guaranteed baseline**, with an optional disabled-by-default adapter interface.
* **Execution Strategy:**
  1. **Default Mode (`GFG_ADAPTER_MODE="manual"`):** Reads and Zod-validates `data/manual/geeksforgeeks.json`. Returns `status: "manual"`, displaying exact owner-verified metrics (or `"Not disclosed"` for `null` fields), the exact `verifiedAt` date, and a direct link to `https://www.geeksforgeeks.org/profile/aryan31d2xk`.
  2. **Optional Adapter Mode (`GFG_ADAPTER_MODE="endpoint"` + server-only `GFG_ENDPOINT_URL`):** Attempts a `3.5s` fetch against an owner-controlled microservice endpoint, validates via Zod, and falls back instantly to `data/manual/geeksforgeeks.json` on any error, timeout, or malformed payload.
* **Zero Fabrication Rule:** Never hardcode unverified current numbers in TypeScript components. Historical snapshots dated `2026-11-30` (LeetCode `168+`, Codeforces rating `1277` / `100+`, GeeksforGeeks `103+`) are stored in provider-independent baseline records (`isLiveData: false`, `"historical-snapshot"` provenance) and MUST always be labelled as historical snapshots rather than live API data until superseded by Milestone 4 integrations.

### 3.5 Data Provenance & Testing Verification Alignment
All integrations and fallback records distinguish six explicit provenance classes:
1. **User-supplied & résumé-supported (`owner-supplied` / `resume-supported`)** — Claims supported only by the owner's supplied résumé MUST NOT be labelled as independently publicly verified.
2. **Verified public links (`verified-public-link`)** — Backed by supplied public URLs (profiles, repos, event pages, demos).
3. **Historical statistics (`historical-snapshot`)** — Snapshot records explicitly dated (`2026-11-30`) with `isLiveData: false`.
4. **Pending claims (`pending-verification`)** — Unconfirmed submissions (`UnsaidTalks`).
5. **Draft content (`draft`)** — Unverified projects or unconfirmed event identities (`The Unwritten Atlas`, `haX baby`, `CodeQuezt`).
6. **Future API-provided telemetry (`live`)** — Reserved for Milestone 4 provider adapters.

Testing of provider contracts and fallback behavior uses the approved stack: Node.js built-in `node:test`, `node:assert/strict`, `tsx --test`, Testing Library, `jsdom`, and Playwright (no Vite or Vitest).

---

## 4. Environment Variable & Secrets Boundary

| Variable | Exposure | Required? | Purpose |
| :--- | :--- | :--- | :--- |
| `GITHUB_TOKEN` | Server-only | Optional | Raises GitHub REST limit (60 -> 5,000/hr) and enables GraphQL 365-day contribution calendar. |
| `UPSTASH_REDIS_REST_URL` | Server-only | Optional | Persistent serverless fallback cache across cold starts. |
| `UPSTASH_REDIS_REST_TOKEN` | Server-only | Optional | Auth token for Upstash Redis. |
| `REVALIDATION_SECRET` | Server-only | Optional | Authorizes `POST /api/revalidate` cache purge requests. |
| `GFG_ADAPTER_MODE` | Server-only | Optional (default `manual`) | Selects `manual` vs `endpoint` adapter for GeeksforGeeks. |
| `GFG_ENDPOINT_URL` | Server-only | Optional | Private/controlled endpoint URL if live GFG adapter is enabled. |
| `NEXT_PUBLIC_SITE_URL` | Public safe | Recommended | Canonical base URL for SEO metadata, `sitemap.xml`, and OG URLs. |

**Forbidden Patterns:**
- `NEXT_PUBLIC_GITHUB_TOKEN` or any secret prefixed with `NEXT_PUBLIC_`.
- Direct browser `fetch('https://leetcode.com/graphql')` (triggers CORS blocks and exposes client behavior).
- Committing `.env.local` or credential files (`.gitignore` must exclude `.env*` except `.env.example`).

---

## 5. Technical Risk & Fallback Register

| Risk ID | Risk Description | Likelihood | Severity | Mitigation & Fallback |
| :--- | :--- | :--- | :--- | :--- |
| **R-01** | **LeetCode GraphQL changes schema or blocks Vercel datacenter IPs with Cloudflare 403** | High | Medium | Isolated mapper + Zod validation + 30-min circuit breaker + Tier 2/3 retained snapshot (`status: "cached"`). |
| **R-02** | **GitHub unauthenticated 60 req/hr limit hit on shared Vercel egress IP** | High | Medium | `If-None-Match` ETag (`304` free), 1h+ Next.js cache, in-flight request deduplication, optional server `GITHUB_TOKEN`, snapshot fallback. |
| **R-03** | **Codeforces `"Call limit exceeded"` or temporary maintenance downtime** | Medium | Medium | Sequential `350ms`-throttled requests, 2h cache, stale-if-error snapshot retention. |
| **R-04** | **GeeksforGeeks scraping/third-party wrapper breaks or blocks requests** | Very High | Low (mitigated) | Default to `verified-manual` JSON ledger with honest `Verified on <date>` badge + direct profile link. |
| **R-05** | **Serverless cold start loses in-memory fallback when upstream API is down** | Medium | Medium | Tier 3 repo-committed JSON snapshots (`data/snapshots/*.snapshot.json`) + optional Upstash Redis Tier 2. |
| **R-06** | **Three.js / R3F bundle bloats mobile JS or fails on headless/low-GPU devices** | Medium | High | Procedural geometry only, `next/dynamic({ ssr: false })`, `prefers-reduced-motion` + WebGL probe + `HeroSvgFallback`. |
| **R-07** | **Engineering Journey Map SVG becomes unusable on mobile screens or screen readers** | Medium | High | Dual-mode architecture: responsive SVG Schematic on desktop/tablet + semantic interactive Accessible List View as mobile default and manual toggle. |
| **R-08** | **React 19 peer dependency conflicts with 3D ecosystem libraries** | Low-Med | Medium | Pin `react@~19.3.1` (`<19.4`) from Milestone 1 and defer installing `@react-three/fiber@^9`, `@react-three/drei@^10`, `three`, and `@types/three` until Milestone 5, verifying clean production build prior to implementing the 3D scene. |

---

## 6. Daily Activity Provider Contract & Normalization Rules (Milestone 4 → Milestone 5)

To keep the **Problem Solving / Coding Activity** showcase (`PlatformActivityDay` & `CrossPlatformActivityDay`) honest, deterministic, and ready for Milestone 5 live synchronization without fabricating daily records in Milestone 4:

1. **Timezone Normalization Rule (`Asia/Kolkata`, UTC+05:30):**
   - All platform timestamps (`submissionCalendar` Unix epochs from LeetCode, `creationTimeSeconds` from Codeforces `user.status`, and GeeksforGeeks solved-problem timestamps) MUST normalize onto calendar date keys (`YYYY-MM-DD`) using fixed `Asia/Kolkata` (`UTC+05:30`, no DST) arithmetic inside `src/lib/activity/dates.ts`.
   - SSR and Client Components MUST NOT call `Date.now()` or locale-dependent date formatting during hydration.
2. **Exact Per-Platform Metric Isolation (Zero Cross-Metric Addition):**
   - **LeetCode (`leetcode-submissions`):** Public GraphQL `matchedUser.userCalendar.submissionCalendar` (`Referer: https://leetcode.com`, zero `LEETCODE_SESSION`/`csrftoken` cookies). Represents submission events per day, NEVER guaranteed unique accepted solves.
   - **Codeforces (`codeforces-submissions`):** Official REST `/api/user.status` (`creationTimeSeconds`, `verdict`, `problem`) with sequential pagination respecting **one request per >= 2 seconds** rate spacing and response caching in Milestone 5. Represents daily submissions, NEVER unique solved problems.
   - **GeeksforGeeks (`gfg-solved-timestamps`):** Isolated best-effort JSON adapter (`GFG_ADAPTER_MODE`) for solved-problem timestamps with explicit fallback to verified manual/historical data (`data/manual/geeksforgeeks.json` and `HISTORICAL_STATS`). No official public statistics API exists; never depend on fragile HTML scraping.
   - **Combined Calendar Semantics (`All Platforms`):** `activePlatformCount` (`0..3`) counts distinct platforms recording `> 0` available activity on that day. It MUST NEVER sum unlike daily submission/solve metrics into one synthetic count.
3. **Failure, Partial Sync, Aggregate Data States & Counting Rules:**
   - **Dynamic Total Requirement:** `371+` (`168+` + `100+` + `103+` dated November 30, 2026) is strictly a `historical-fallback` snapshot (`src/content/historical-stats.ts`) and MUST never be hardcoded permanently into UI components. Whenever live Milestone 5 providers supply updated verified totals, the headline aggregate automatically recomputes (`resolveDynamicProblemSolvingSummary`) and supersedes `371+`.
   - **Five Aggregate Data States:**
     - `fresh`: All three providers (`leetcode`, `codeforces`, `geeksforgeeks`) return current verified totals; renders live sum + timestamp.
     - `stale`: All three have counts with at least one retained last-known-good cached value; renders last-known-good total with `STALE` label.
     - `partial`: One or two providers are `unavailable`; renders the sum across available providers only and explicitly names the unsynchronized platform(s) excluded from the sum.
     - `historical-fallback`: Used only when live/stale provider totals are unavailable (`371+`, clearly labelled November 30, 2026).
     - `unavailable`: All three unavailable and no fallback active (`solvedCount: null`, rendered as `"Unavailable"`, NEVER `0`).
   - **Per-Platform Solve Counting Rules (Totals vs. Daily Calendar Metrics):**
     - **LeetCode Total:** Accepted problems solved from verified platform statistics (`submitStatsGlobal`), distinct from `submissionCalendar` daily submission counts.
     - **Codeforces Total:** Distinct problems with accepted (`OK`) verdict submissions from `user.status`, never total submission count.
     - **GeeksforGeeks Total:** Verified solved-problem count from GFG statistics / verified manual snapshot.
   - **Caching & Scheduled Revalidation:** Do not fetch external platform APIs uncached on every page visit. Use Next.js Data Cache (`stats:leetcode` 6h, `stats:codeforces` 2h with `>= 2s` spacing, `stats:geeksforgeeks` 6h) paired with scheduled revalidation (`/api/revalidate` / cron) and retained snapshot fallback.
   - Aggregate totals MUST always be labelled **`"Platform-reported solves"`** (never `"unique questions solved"`), because the same problem may exist across platforms without cross-platform deduplication.

---

## 7. Milestone 5 As-Built Operational Notes (Cache Durability, Cron & WebGL Warning)

### 7.1 Cache & Snapshot Durability
- **In-Memory Fallback Volatility:** `InMemorySnapshotStore` (`src/lib/stats/snapshot/store.ts`) persists snapshots only inside process memory and is **not durable across serverless cold starts**, function recycle events, or multi-instance scaling. During a cold outage with no persistent store configured, `src/app/page.tsx` and `src/lib/stats/service.ts` fall back safely to the November 30, 2026 `371+` historical baseline (`historical-fallback`).
- **Optional Upstash Persistence (Recommended for Production):** `UpstashRestSnapshotStore` (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, strictly server-only) is **optional** so local development and stateless previews run without external infrastructure, and **recommended for production reliability** so last-known-good snapshots (`stale` / `partial` recovery) and ETag metadata survive cold starts.
- **Daily Vercel Hobby Cron Cadence:** `vercel.json` schedules `/api/cron/refresh-stats` (`0 2 * * *`), which executes **once daily** (`02:00 UTC`) under Vercel Hobby cron limits and authorizes requests via `CRON_SECRET` (`503` if unset, `401` on invalid bearer token).
- **TTL & Revalidation Semantics:** Per-provider `unstable_cache` TTLs (`codeforces`: `7200s` / 2h, `leetcode`: `21600s` / 6h, `geeksforgeeks`: `21600s` / 6h, `github`: `43200s` / 12h) and page ISR (`export const revalidate = 7200`) bound staleness windows cleanly and **do not guarantee an immediate upstream refresh** on visitor requests unless explicitly purged via `/api/cron/refresh-stats`.

### 7.2 Non-Blocking `THREE.Clock` Deprecation Warning
- **Root Cause:** `@react-three/fiber@9.8.2` internally instantiates `new THREE.Clock()` inside its event/store initialization (`node_modules/@react-three/fiber/dist/events-*.js`), which emits Three.js `0.187.0` deprecation notice `THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.` in Chromium consoles.
- **Verification & Status:** Portfolio 3D components (`src/components/three/*`) do **not** construct `THREE.Clock` directly (animation uses R3F `useFrame` delta clamping). `9.8.2` is currently the latest stable React 19 compatible `@react-three/fiber` release (only `10.0.0-alpha` / `canary` pre-releases exist above it), and `node_modules` is intentionally left unmodified.
- **Impact:** Non-blocking console warning only; zero uncaught errors, zero functional impact, and full WebGL + SVG fallback behavior passes all Playwright assertions.
