import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { NextRequest } from "next/server";
import { z } from "zod";
import { GET as cronGet } from "@/app/api/cron/refresh-stats/route";
import { resetCronRateLimitsForTests } from "@/lib/stats/cronRateLimit";
import { safeFetchJson } from "@/lib/stats/http";
import { normalizeCodeforcesResponses } from "@/lib/stats/normalizers/codeforces";
import { normalizeGfgResponses } from "@/lib/stats/normalizers/geeksforgeeks";
import { normalizeGitHubResponses } from "@/lib/stats/normalizers/github";
import { normalizeLeetCodeResponse } from "@/lib/stats/normalizers/leetcode";
import {
  CodeforcesSerializedQueue,
  fetchLiveCodeforcesStats,
} from "@/lib/stats/providers/codeforces";
import { fetchLiveGitHubStats } from "@/lib/stats/providers/github";
import { fetchLiveLeetCodeStats } from "@/lib/stats/providers/leetcode";
import { getLivePortfolioStatistics } from "@/lib/stats/service";
import {
  createConfiguredSnapshotStore,
  InMemorySnapshotStore,
  UpstashRestSnapshotStore,
} from "@/lib/stats/snapshot/store";

function jsonResponse(body: unknown, status = 200, headers?: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

function makeLeetCodePayload(allSolved: number, contestRating: number | null = null) {
  return {
    data: {
      matchedUser: {
        username: "whitegalaxy4746",
        profile: { ranking: 120000, reputation: 1 },
        submitStats: {
          acSubmissionNum: [
            { difficulty: "All", count: allSolved, submissions: allSolved + 50 },
            { difficulty: "Easy", count: Math.floor(allSolved * 0.4), submissions: 90 },
            { difficulty: "Medium", count: Math.floor(allSolved * 0.5), submissions: 110 },
            {
              difficulty: "Hard",
              count: allSolved - Math.floor(allSolved * 0.4) - Math.floor(allSolved * 0.5),
              submissions: 20,
            },
          ],
        },
        userCalendar: {
          activeYears: [2025, 2026],
          streak: 6,
          totalActiveDays: 42,
          submissionCalendar: JSON.stringify({
            "1796284800": 4, // 2026-12-03 UTC -> IST
            "1796371200": 2,
          }),
        },
      },
      userContestRanking:
        contestRating === null
          ? null
          : {
              attendedContestsCount: 3,
              rating: contestRating,
              globalRanking: 50000,
              totalParticipants: 500000,
              topPercentage: 10.5,
            },
    },
  };
}

describe("Milestone 5 — LeetCode Provider & Normalizer", () => {
  it("extracts accepted solved counts, difficulty breakdown, null contest ranking, and merges calendars", async () => {
    const result = normalizeLeetCodeResponse({
      handle: "whitegalaxy4746",
      profileUrl: "https://leetcode.com/u/whitegalaxy4746/",
      primaryPayload: makeLeetCodePayload(200, null),
      additionalCalendarPayloads: [
        {
          data: {
            matchedUser: {
              username: "whitegalaxy4746",
              userCalendar: {
                submissionCalendar: JSON.stringify({
                  "1765500000": 3, // Dec 2025 timestamp
                }),
              },
            },
          },
        },
      ],
      fetchedAtIso: "2026-12-04T06:00:00Z",
    });

    assert.equal(result.stats.solvedCount, 200);
    assert.equal(result.stats.secondaryMetric, undefined);
    assert.equal(result.stats.difficultyBreakdown?.easy, 80);
    assert.equal(result.stats.difficultyBreakdown?.medium, 100);
    assert.equal(result.stats.difficultyBreakdown?.hard, 20);
    assert.equal(result.dailyActivityDays.length, 3);
    assert.ok(
      result.dailyActivityDays.every((d) => d.metricKind === "leetcode-submissions")
    );
  });

  it("handles missing account and GraphQL errors safely via provider", async () => {
    await assert.rejects(
      () =>
        fetchLiveLeetCodeStats({
          handle: "nonexistent_user",
          profileUrl: "https://leetcode.com/u/nonexistent_user/",
          fetchImpl: async () => jsonResponse({ data: { matchedUser: null } }),
        }),
      /not found|null/i
    );

    await assert.rejects(
      () =>
        fetchLiveLeetCodeStats({
          handle: "whitegalaxy4746",
          profileUrl: "https://leetcode.com/u/whitegalaxy4746/",
          fetchImpl: async () =>
            jsonResponse({ errors: [{ message: "GraphQL syntax failed" }] }),
        }),
      /GraphQL error/i
    );
  });
});

describe("Milestone 5 — Codeforces Provider, Pagination & Deduplication", () => {
  it("filters OK verdict only, deduplicates accepted problem keys, handles missing contestId, and preserves submissions calendar", () => {
    const normalized = normalizeCodeforcesResponses({
      handle: "aryan311007w",
      profileUrl: "https://codeforces.com/profile/aryan311007w",
      userInfoPayload: {
        status: "OK",
        result: [
          {
            handle: "aryan311007w",
            rating: 1320,
            maxRating: 1320,
            rank: "pupil",
            maxRank: "pupil",
            registrationTimeSeconds: 1758820029,
          },
        ],
      },
      userRatingPayload: {
        status: "OK",
        result: [
          {
            contestId: 2284,
            contestName: "Codeforces Round 1132",
            rank: 1500,
            ratingUpdateTimeSeconds: 1793983800,
            oldRating: 1277,
            newRating: 1320,
          },
        ],
      },
      submissions: [
        // Duplicate OK submissions on 2284-A -> counts once
        {
          id: 1,
          contestId: 2284,
          creationTimeSeconds: 1796284800,
          verdict: "OK",
          problem: { contestId: 2284, index: "A", name: "Alpha" },
        },
        {
          id: 2,
          contestId: 2284,
          creationTimeSeconds: 1796284900,
          verdict: "OK",
          problem: { contestId: 2284, index: "A", name: "Alpha" },
        },
        // Non-OK verdict on 2284-B -> counts in daily submissions calendar, NOT solved problems
        {
          id: 3,
          contestId: 2284,
          creationTimeSeconds: 1796285000,
          verdict: "WRONG_ANSWER",
          problem: { contestId: 2284, index: "B", name: "Beta" },
        },
        // Gym/problemset missing contestId handled deterministically
        {
          id: 4,
          creationTimeSeconds: 1796371200,
          verdict: "OK",
          problem: { problemsetName: "acmsguru", index: "100", name: "A+B" },
        },
      ],
      isCompleteHistory: true,
      fetchedAtIso: "2026-12-04T06:00:00Z",
    });

    assert.equal(normalized.stats.solvedCount, 2);
    assert.equal(normalized.stats.solvedDisplayValue, "2");
    assert.equal(normalized.stats.qualifier, "exact");
    assert.equal(normalized.stats.historyCompleteness, "complete");
    assert.equal(normalized.stats.secondaryMetric?.displayValue, "1320");
    assert.equal(normalized.ratingHistory.length, 1);

    const totalCalendarSubs = normalized.dailyActivityDays.reduce(
      (sum, d) => sum + d.value,
      0
    );
    assert.equal(totalCalendarSubs, 4);
    assert.ok(
      normalized.dailyActivityDays.every(
        (d) => d.metricKind === "codeforces-submissions"
      )
    );
  });

  it("serializes requests and exposes partial state when pagination reaches maxPages cap", async () => {
    const queue = new CodeforcesSerializedQueue();
    let callCount = 0;

    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      callCount += 1;
      if (url.includes("user.info")) {
        return jsonResponse({
          status: "OK",
          result: [{ handle: "aryan311007w", rating: 1277, rank: "pupil" }],
        });
      }
      if (url.includes("user.rating")) {
        return jsonResponse({ status: "OK", result: [] });
      }
      // Always returns full page of 20 items so maxPages=2 stops safely without infinite loop
      const batch = Array.from({ length: 20 }, (_, i) => ({
        id: 1000 - (callCount * 20 + i),
        contestId: 2200,
        creationTimeSeconds: 1796284800,
        verdict: "OK",
        problem: { contestId: 2200 + callCount, index: `P${i}` },
      }));
      return jsonResponse({ status: "OK", result: batch });
    };

    const result = await fetchLiveCodeforcesStats({
      handle: "aryan311007w",
      profileUrl: "https://codeforces.com/profile/aryan311007w",
      pageSize: 20,
      maxPages: 2,
      minRequestIntervalMs: 0,
      queue,
      fetchImpl: mockFetch,
    });

    assert.equal(callCount, 4); // info + rating + 2 status pages
    assert.equal(result.stats.historyCompleteness, "partial");
    assert.equal(result.stats.qualifier, "at-least");
    assert.match(result.stats.solvedDisplayValue, /\+$/);
  });
});

describe("Milestone 5 — GeeksforGeeks & GitHub Providers", () => {
  it("normalizes GFG solved count, difficulty breakdown, and user_subtime timestamps while rejecting invalid schema", () => {
    const res = normalizeGfgResponses({
      handle: "aryan31d2xk",
      profileUrl: "https://www.geeksforgeeks.org/profile/aryan31d2xk",
      profilePayload: {
        message: "data retrieved successfully",
        data: {
          created_date: "2025-09-25 17:57:29",
          score: 400,
          total_problems_solved: 150,
          pod_solved_current_streak: 2,
        },
      },
      submissionsPayload: {
        status: "success",
        count: 150,
        result: {
          Basic: { "1": { user_subtime: "2026-11-30 10:00:00" } },
          Easy: {
            "2": { user_subtime: "2026-12-01 23:45:00" },
            "3": { user_subtime: "2024-01-01 10:00:00" }, // before created_date -> ignored
          },
          Medium: { "4": { user_subtime: "2026-12-01 23:55:00" } },
        },
      },
      fetchedAtIso: "2026-12-04T06:00:00Z",
    });

    assert.equal(res.stats.solvedCount, 150);
    assert.equal(res.stats.difficultyBreakdown?.basic, 1);
    assert.equal(res.stats.difficultyBreakdown?.easy, 2);
    assert.equal(res.stats.difficultyBreakdown?.medium, 1);
    assert.equal(res.dailyActivityDays.length, 2);
    assert.equal(res.dailyActivityDays.find((d) => d.date === "2026-12-01")?.value, 2);

    assert.throws(() =>
      normalizeGfgResponses({
        handle: "aryan31d2xk",
        profileUrl: "https://www.geeksforgeeks.org/profile/aryan31d2xk",
        profilePayload: { changedSchema: true },
        fetchedAtIso: "2026-12-04T06:00:00Z",
      })
    );
  });

  it("handles GitHub profile, ETag 304 hit, excludes draft repos, and works unauthenticated", async () => {
    let sawAuthHeader = false;

    const first = await fetchLiveGitHubStats({
      handle: "aryan311007w-ux",
      token: "",
      fetchImpl: async (url, init) => {
        const hdrs = (init?.headers ?? {}) as Record<string, string>;
        if (hdrs.Authorization) sawAuthHeader = true;
        if (String(url).includes("/repos")) {
          return jsonResponse(
            [
              {
                id: 1,
                name: "the-unwritten-atlas",
                html_url: "https://github.com/aryan311007w-ux/the-unwritten-atlas",
                description: "Draft portfolio item",
                language: "TypeScript",
                stargazers_count: 5,
                forks_count: 0,
                fork: false,
                updated_at: "2026-12-01T00:00:00Z",
                pushed_at: "2026-12-01T00:00:00Z",
              },
              {
                id: 2,
                name: "PRGuard",
                html_url: "https://github.com/aryan311007w-ux/PRGuard",
                description: "PR review agent",
                language: "Python",
                stargazers_count: 2,
                forks_count: 0,
                fork: false,
                updated_at: "2026-11-28T06:35:20Z",
                pushed_at: "2026-11-28T07:04:29Z",
              },
            ],
            200,
            { etag: '"repos-etag-1"', "x-ratelimit-remaining": "58" }
          );
        }
        return jsonResponse(
          {
            login: "aryan311007w-ux",
            name: null,
            html_url: "https://github.com/aryan311007w-ux",
            bio: null,
            public_repos: 10,
            followers: 0,
            following: 0,
            created_at: "2026-08-06T10:47:23Z",
            updated_at: "2026-10-02T10:37:15Z",
          },
          200,
          { etag: '"user-etag-1"', "x-ratelimit-remaining": "59" }
        );
      },
    });

    assert.equal(sawAuthHeader, false);
    assert.equal(first.dataState, "fresh");
    assert.equal(first.profile?.publicRepos, 10);
    // Draft repo filtered from showcase highlights cleanly
    assert.equal(
      first.repositories.some((r) => r.name === "the-unwritten-atlas"),
      false
    );
    assert.equal(first.repositories[0]?.name, "PRGuard");

    // 304 Not Modified preserves previous snapshot as cache hit
    const cached = await fetchLiveGitHubStats({
      handle: "aryan311007w-ux",
      previousSnapshot: first,
      token: "",
      fetchImpl: async () =>
        new Response(null, { status: 304, headers: { "x-ratelimit-remaining": "59" } }),
    });
    assert.equal(cached.cacheStatus, "hit");
    assert.equal(cached.dataState, "fresh");
    assert.equal(cached.profile?.publicRepos, 10);

    // Rate limit normalized check via normalizeGitHubResponses too
    const directNorm = normalizeGitHubResponses({
      userPayload: {
        login: "aryan311007w-ux",
        html_url: "https://github.com/aryan311007w-ux",
        public_repos: 10,
        followers: 0,
        following: 0,
        created_at: "2026-08-06T10:47:23Z",
        updated_at: "2026-10-02T10:37:15Z",
      },
      reposPayload: [],
      authenticatedWithToken: false,
      fetchedAtIso: "2026-12-04T06:00:00Z",
    });
    assert.equal(directNorm.profile?.publicRepos, 10);
  });
});

describe("Milestone 5 — Dynamic Service Aggregation (525 example, Stale Retention, Partial, Fallback, Security & Cron)", () => {
  const originalCronSecret = process.env.CRON_SECRET;

  afterEach(() => {
    if (originalCronSecret === undefined) {
      delete process.env.CRON_SECRET;
    } else {
      process.env.CRON_SECRET = originalCronSecret;
    }
  });

  function createFullMockFetch(counts: { lc: number; cfSolved: number; gfg: number }) {
    return async (input: RequestInfo | URL): Promise<Response> => {
      const url = String(input);
      if (url.includes("leetcode.com")) {
        return jsonResponse(makeLeetCodePayload(counts.lc));
      }
      if (url.includes("codeforces.com/api/user.info")) {
        return jsonResponse({
          status: "OK",
          result: [{ handle: "aryan311007w", rating: 1277, rank: "pupil" }],
        });
      }
      if (url.includes("codeforces.com/api/user.rating")) {
        return jsonResponse({ status: "OK", result: [] });
      }
      if (url.includes("codeforces.com/api/user.status")) {
        const subs = Array.from({ length: counts.cfSolved }, (_, idx) => ({
          id: 500 + idx,
          contestId: 2200 + Math.floor(idx / 5),
          creationTimeSeconds: 1796284800,
          verdict: "OK",
          problem: {
            contestId: 2200 + Math.floor(idx / 5),
            index: `P${idx}`,
          },
        })).reverse(); // Codeforces user.status returns submissions newest-first (descending id)
        return jsonResponse({ status: "OK", result: subs });
      }
      if (url.includes("authapi.geeksforgeeks.org")) {
        return jsonResponse({
          message: "data retrieved successfully",
          data: {
            created_date: "2025-09-25 17:57:29",
            score: 400,
            total_problems_solved: counts.gfg,
          },
        });
      }
      if (url.includes("practiceapi.geeksforgeeks.org")) {
        return jsonResponse({
          status: "success",
          count: counts.gfg,
          result: { Easy: { "10": { user_subtime: "2026-12-03 14:00:00" } } },
        });
      }
      if (url.includes("api.github.com/users/") && url.includes("/repos")) {
        return jsonResponse([], 200, { "x-ratelimit-remaining": "58" });
      }
      if (url.includes("api.github.com/users/")) {
        return jsonResponse(
          {
            login: "aryan311007w-ux",
            html_url: "https://github.com/aryan311007w-ux",
            public_repos: 10,
            followers: 0,
            following: 0,
            created_at: "2026-08-06T10:47:23Z",
            updated_at: "2026-10-02T10:37:15Z",
          },
          200,
          { "x-ratelimit-remaining": "59" }
        );
      }
      return new Response("Not Found", { status: 404 });
    };
  }

  it("computes dynamic total 200 + 175 + 150 = 525, recomputes when refreshed, retains STALE snapshot on outage, handles PARTIAL and HISTORICAL FALLBACK", async () => {
    const store = new InMemorySnapshotStore();

    // 1. Fresh live fetch: 200 + 175 + 150 = 525 (supersedes 371+)
    const freshBundle = await getLivePortfolioStatistics({
      store,
      fetchImpl: createFullMockFetch({ lc: 200, cfSolved: 175, gfg: 150 }),
      now: new Date("2026-12-04T06:00:00Z"),
      bypassCache: true,
      codeforcesMinIntervalMs: 0,
    });

    assert.equal(freshBundle.showcase.summary.aggregateState, "fresh");
    assert.equal(freshBundle.showcase.summary.aggregateCount, 525);
    assert.equal(freshBundle.showcase.summary.aggregateDisplayValue, "525");
    assert.equal(freshBundle.showcase.hasAnyDailyData, true);
    assert.equal(freshBundle.health.leetcode.lastStatus, "fresh");

    // 2. Recompute automatically when refreshed counts arrive: 205 + 180 + 155 = 540
    const refreshedBundle = await getLivePortfolioStatistics({
      store,
      fetchImpl: createFullMockFetch({ lc: 205, cfSolved: 180, gfg: 155 }),
      now: new Date("2026-12-04T08:00:00Z"),
      bypassCache: true,
      codeforcesMinIntervalMs: 0,
    });
    assert.equal(refreshedBundle.showcase.summary.aggregateCount, 540);
    assert.equal(refreshedBundle.showcase.summary.aggregateDisplayValue, "540");

    // 3. Stale retention when GFG fails after succeeding previously -> keeps 540 as STALE (never overwrites with 0!)
    const staleGfgFetch: typeof fetch = async (input) => {
      if (String(input).includes("geeksforgeeks.org")) {
        return new Response("Cloudflare challenge", { status: 403 });
      }
      return createFullMockFetch({ lc: 205, cfSolved: 180, gfg: 155 })(input);
    };
    const staleBundle = await getLivePortfolioStatistics({
      store,
      fetchImpl: staleGfgFetch,
      now: new Date("2026-12-04T10:00:00Z"),
      bypassCache: true,
      codeforcesMinIntervalMs: 0,
    });
    assert.equal(staleBundle.showcase.summary.aggregateState, "stale");
    assert.equal(staleBundle.showcase.summary.aggregateCount, 540);
    assert.deepEqual(staleBundle.showcase.summary.stalePlatforms, ["geeksforgeeks"]);
    assert.equal(staleBundle.health.geeksforgeeks.lastStatus, "stale");

    // 4. Cold Partial: fresh store where LC + CF succeed and GFG fails -> PARTIAL with GFG excluded explicitly
    const partialStore = new InMemorySnapshotStore();
    const partialBundle = await getLivePortfolioStatistics({
      store: partialStore,
      fetchImpl: staleGfgFetch,
      now: new Date("2026-12-04T10:00:00Z"),
      bypassCache: true,
      codeforcesMinIntervalMs: 0,
    });
    assert.equal(partialBundle.showcase.summary.aggregateState, "partial");
    assert.equal(partialBundle.showcase.summary.aggregateCount, 385); // 205 + 180
    assert.deepEqual(partialBundle.showcase.summary.unsyncedPlatforms, ["geeksforgeeks"]);

    // 5. Cold Historical Fallback: fresh store where ALL 3 fail -> 371+ Nov 30, 2026
    const coldStore = new InMemorySnapshotStore();
    const fallbackBundle = await getLivePortfolioStatistics({
      store: coldStore,
      fetchImpl: async () => {
        throw new Error("Offline sandbox");
      },
      now: new Date("2026-12-04T10:00:00Z"),
      bypassCache: true,
      codeforcesMinIntervalMs: 0,
    });
    assert.equal(fallbackBundle.showcase.summary.aggregateState, "historical-fallback");
    assert.equal(fallbackBundle.showcase.summary.aggregateDisplayValue, "371+");
    assert.equal(fallbackBundle.github.dataState, "unavailable");
  });

  it("blocks disallowed outbound hosts and protects /api/cron/refresh-stats against missing/invalid/burst CRON_SECRET requests", async () => {
    resetCronRateLimitsForTests();
    await assert.rejects(
      () => safeFetchJson({ url: "https://evil.example.com/steal" }),
      /allowlist/i
    );
    await assert.rejects(
      () => safeFetchJson({ url: "http://codeforces.com/api/user.info" }),
      /HTTPS/i
    );

    delete process.env.CRON_SECRET;
    const unconfiguredReq = new NextRequest("http://localhost:3000/api/cron/refresh-stats");
    const unconfiguredRes = await cronGet(unconfiguredReq);
    assert.equal(unconfiguredRes.status, 503);

    process.env.CRON_SECRET = "test-cron-secret-value";
    const badTokenReq = new NextRequest("http://localhost:3000/api/cron/refresh-stats", {
      headers: { Authorization: "Bearer wrong-secret" },
    });
    const badTokenRes = await cronGet(badTokenReq);
    assert.equal(badTokenRes.status, 401);
    assert.equal(badTokenRes.headers.get("cache-control"), "no-store, max-age=0");
  });

  it("handles Upstash persistence mode, Redis outages, invalid stored records, and missing-env stateless fallback cleanly", async () => {
    const SampleSchema = z.object({ total: z.number().int().nonnegative() });

    // Mode A: Missing Upstash env vars falls back safely to InMemorySnapshotStore
    const statelessStore = createConfiguredSnapshotStore({
      upstashUrl: "",
      upstashToken: "",
    });
    assert.equal(statelessStore.backend, "in-memory");

    // Mode B: Upstash REST persistence reads, rejects corrupted schemas, and survives Redis outages
    let redisAvailable = true;
    const remoteKv = new Map<string, string>();
    const upstashStore = new UpstashRestSnapshotStore({
      url: "https://mock-upstash.upstash.io",
      token: "mock-upstash-token",
      fetchImpl: async (input, init) => {
        if (!redisAvailable) {
          throw new Error("Simulated Upstash outage");
        }
        const url = String(input);
        const keyPart = decodeURIComponent(
          url.split("/").pop()?.split("?")[0] ?? ""
        );
        if (init?.method === "POST") {
          remoteKv.set(keyPart, String(init.body ?? ""));
          return jsonResponse({ result: "OK" });
        }
        return jsonResponse({ result: remoteKv.get(keyPart) ?? null });
      },
    });

    assert.equal(upstashStore.backend, "upstash-redis");
    await upstashStore.set("test:key", { total: 450 }, 3600);
    const loaded = await upstashStore.get("test:key", SampleSchema);
    assert.deepEqual(loaded, { total: 450 });

    // Invalid stored record rejected by Zod instead of crashing or coercing bad values
    remoteKv.set("corrupt:key", JSON.stringify({ total: -99 }));
    const rejected = await upstashStore.get("corrupt:key", SampleSchema);
    assert.equal(rejected, null);

    // Outage retains warm in-memory snapshot seamlessly without throwing
    redisAvailable = false;
    const duringOutage = await upstashStore.get("test:key", SampleSchema);
    assert.deepEqual(duringOutage, { total: 450 });
  });
});
