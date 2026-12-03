import "server-only";

import { z } from "zod";
import { HISTORICAL_STATS } from "@/content/historical-stats";
import { PROFILE } from "@/content/profile";
import {
  buildHistoricalProviderSnapshots,
  getCurrentKolkataDateAndYear,
  HISTORICAL_SNAPSHOT_ANCHOR_DATE,
  NormalizedPlatformStatsRecordSchema,
  PlatformActivityDaySchema,
  resolveDynamicShowcaseData,
  type CodingPlatformId,
  type NormalizedPlatformStatsRecord,
  type PlatformActivityDay,
  type ProblemSolvingShowcaseData,
} from "@/lib/activity";
import {
  STATS_CACHE_TAGS,
  STATS_CACHE_TTL_SECONDS,
  runWithNextCache,
} from "@/lib/stats/cache/statsCache";
import { sanitizeProviderErrorMessage } from "@/lib/stats/http";
import {
  CodeforcesRatingChangeSchema,
  type CodeforcesRatingChange,
} from "@/lib/stats/normalizers/codeforces";
import {
  createUnavailableGitHubEnvelope,
  GitHubStatsEnvelopeSchema,
  type GitHubStatsEnvelope,
} from "@/lib/stats/normalizers/github";
import { fetchLiveCodeforcesStats } from "@/lib/stats/providers/codeforces";
import { fetchLiveGfgStats } from "@/lib/stats/providers/geeksforgeeks";
import { fetchLiveGitHubStats } from "@/lib/stats/providers/github";
import { fetchLiveLeetCodeStats } from "@/lib/stats/providers/leetcode";
import {
  createConfiguredSnapshotStore,
  ProviderHealthRecordSchema,
  type ProviderHealthRecord,
  type SnapshotStore,
} from "@/lib/stats/snapshot/store";

const PersistedLeetCodeSchema = z.object({
  stats: NormalizedPlatformStatsRecordSchema,
  dailyActivityDays: z.array(PlatformActivityDaySchema),
  health: ProviderHealthRecordSchema,
});

const PersistedCodeforcesSchema = z.object({
  stats: NormalizedPlatformStatsRecordSchema,
  dailyActivityDays: z.array(PlatformActivityDaySchema),
  ratingHistory: z.array(CodeforcesRatingChangeSchema),
  cursorState: z.object({
    newestSubmissionId: z.number().int().nullable(),
    oldestSubmissionId: z.number().int().nullable(),
    totalSubmissionsProcessed: z.number().int().nonnegative(),
    isCompleteHistory: z.boolean(),
    solvedProblemKeys: z.array(z.string()),
  }),
  health: ProviderHealthRecordSchema,
});

const PersistedGfgSchema = z.object({
  stats: NormalizedPlatformStatsRecordSchema,
  dailyActivityDays: z.array(PlatformActivityDaySchema),
  health: ProviderHealthRecordSchema,
});

const PersistedGitHubSchema = z.object({
  github: GitHubStatsEnvelopeSchema,
  health: ProviderHealthRecordSchema,
});

const SNAPSHOT_KEYS = {
  leetcode: "developer-hq:stats:leetcode:v1",
  codeforces: "developer-hq:stats:codeforces:v1",
  geeksforgeeks: "developer-hq:stats:gfg:v1",
  github: "developer-hq:stats:github:v1",
} as const;

export interface LivePortfolioStatisticsBundle {
  showcase: ProblemSolvingShowcaseData;
  github: GitHubStatsEnvelope;
  codeforcesRatingHistory: CodeforcesRatingChange[];
  health: Record<"leetcode" | "codeforces" | "geeksforgeeks" | "github", ProviderHealthRecord>;
  snapshotBackend: SnapshotStore["backend"];
}

export interface StatsServiceOptions {
  store?: SnapshotStore;
  fetchImpl?: typeof fetch;
  now?: Date;
  bypassCache?: boolean;
  codeforcesMinIntervalMs?: number;
  githubToken?: string;
}

const inFlightRequests = new Map<string, Promise<unknown>>();

function coalesceInFlight<T>(key: string, work: () => Promise<T>): Promise<T> {
  const existing = inFlightRequests.get(key) as Promise<T> | undefined;
  if (existing) {
    return existing;
  }
  const promise = work().finally(() => {
    inFlightRequests.delete(key);
  });
  inFlightRequests.set(key, promise);
  return promise;
}

function createHistoricalBaselineMap() {
  const records = buildHistoricalProviderSnapshots(
    HISTORICAL_STATS,
    PROFILE.socials
  );
  return new Map(records.map((r) => [r.platform, r]));
}

async function resolveLeetCode(
  store: SnapshotStore,
  options: StatsServiceOptions
): Promise<{
  sourceKind: "live" | "stale" | "unavailable";
  stats: NormalizedPlatformStatsRecord | null;
  dailyActivityDays: PlatformActivityDay[];
  health: ProviderHealthRecord;
}> {
  const now = options.now ?? new Date();
  const attemptIso = now.toISOString();
  const handle = PROFILE.platformHandles.leetcode;
  const profileUrl =
    PROFILE.socials.find((s) => s.platform === "leetcode")?.url ??
    `https://leetcode.com/u/${handle}/`;

  const previous = await store.get(SNAPSHOT_KEYS.leetcode, PersistedLeetCodeSchema);

  try {
    const fresh = await fetchLiveLeetCodeStats({
      handle,
      profileUrl,
      fetchImpl: options.fetchImpl,
      now,
    });

    const health: ProviderHealthRecord = {
      lastAttemptAt: attemptIso,
      lastSuccessAt: attemptIso,
      lastStatus: "fresh",
      lastError: null,
    };

    await store.set(SNAPSHOT_KEYS.leetcode, {
      stats: fresh.stats,
      dailyActivityDays: fresh.dailyActivityDays,
      health,
    });

    return {
      sourceKind: "live",
      stats: fresh.stats,
      dailyActivityDays: fresh.dailyActivityDays,
      health,
    };
  } catch (error) {
    const sanitizedError = sanitizeProviderErrorMessage(error);

    if (previous) {
      const updatedHealth: ProviderHealthRecord = {
        lastAttemptAt: attemptIso,
        lastSuccessAt: previous.health.lastSuccessAt,
        lastStatus: "stale",
        lastError: sanitizedError,
      };
      // Preserve valid snapshot metrics & calendar; never overwrite with failed payload.
      await store.set(SNAPSHOT_KEYS.leetcode, {
        ...previous,
        health: updatedHealth,
      });
      return {
        sourceKind: "stale",
        stats: {
          ...previous.stats,
          dataState: "stale",
          cacheStatus: "stale",
          errorMessage: sanitizedError,
        },
        dailyActivityDays: previous.dailyActivityDays.map((d) => ({
          ...d,
          source: "cached",
        })),
        health: updatedHealth,
      };
    }

    return {
      sourceKind: "unavailable",
      stats: null,
      dailyActivityDays: [],
      health: {
        lastAttemptAt: attemptIso,
        lastSuccessAt: null,
        lastStatus: "unavailable",
        lastError: sanitizedError,
      },
    };
  }
}

async function resolveCodeforces(
  store: SnapshotStore,
  options: StatsServiceOptions
): Promise<{
  sourceKind: "live" | "stale" | "unavailable";
  stats: NormalizedPlatformStatsRecord | null;
  dailyActivityDays: PlatformActivityDay[];
  ratingHistory: CodeforcesRatingChange[];
  health: ProviderHealthRecord;
}> {
  const now = options.now ?? new Date();
  const attemptIso = now.toISOString();
  const handle = PROFILE.platformHandles.codeforces;
  const profileUrl =
    PROFILE.socials.find((s) => s.platform === "codeforces")?.url ??
    `https://codeforces.com/profile/${handle}`;

  const previous = await store.get(
    SNAPSHOT_KEYS.codeforces,
    PersistedCodeforcesSchema
  );

  try {
    const fresh = await fetchLiveCodeforcesStats({
      handle,
      profileUrl,
      priorCursorState: previous?.cursorState,
      minRequestIntervalMs: options.codeforcesMinIntervalMs,
      fetchImpl: options.fetchImpl,
      now,
    });

    // If incremental cursor stopped at previous newestSubmissionId, merge prior daily days smoothly.
    let mergedDays = fresh.dailyActivityDays;
    if (previous?.dailyActivityDays?.length && previous.cursorState.isCompleteHistory) {
      const dayMap = new Map<string, PlatformActivityDay>();
      for (const prevDay of previous.dailyActivityDays) {
        dayMap.set(prevDay.date, { ...prevDay, fetchedAt: attemptIso });
      }
      for (const newDay of fresh.dailyActivityDays) {
        const existing = dayMap.get(newDay.date);
        dayMap.set(
          newDay.date,
          existing && existing.value > newDay.value ? existing : newDay
        );
      }
      mergedDays = Array.from(dayMap.values()).sort((a, b) =>
        a.date.localeCompare(b.date)
      );
    }

    const health: ProviderHealthRecord = {
      lastAttemptAt: attemptIso,
      lastSuccessAt: attemptIso,
      lastStatus: "fresh",
      lastError: null,
    };

    await store.set(SNAPSHOT_KEYS.codeforces, {
      stats: fresh.stats,
      dailyActivityDays: mergedDays,
      ratingHistory: fresh.ratingHistory,
      cursorState: fresh.cursorState,
      health,
    });

    return {
      sourceKind: "live",
      stats: fresh.stats,
      dailyActivityDays: mergedDays,
      ratingHistory: fresh.ratingHistory,
      health,
    };
  } catch (error) {
    const sanitizedError = sanitizeProviderErrorMessage(error);

    if (previous) {
      const updatedHealth: ProviderHealthRecord = {
        lastAttemptAt: attemptIso,
        lastSuccessAt: previous.health.lastSuccessAt,
        lastStatus: "stale",
        lastError: sanitizedError,
      };
      await store.set(SNAPSHOT_KEYS.codeforces, {
        ...previous,
        health: updatedHealth,
      });
      return {
        sourceKind: "stale",
        stats: {
          ...previous.stats,
          dataState: "stale",
          cacheStatus: "stale",
          errorMessage: sanitizedError,
        },
        dailyActivityDays: previous.dailyActivityDays.map((d) => ({
          ...d,
          source: "cached",
        })),
        ratingHistory: previous.ratingHistory,
        health: updatedHealth,
      };
    }

    return {
      sourceKind: "unavailable",
      stats: null,
      dailyActivityDays: [],
      ratingHistory: [],
      health: {
        lastAttemptAt: attemptIso,
        lastSuccessAt: null,
        lastStatus: "unavailable",
        lastError: sanitizedError,
      },
    };
  }
}

async function resolveGfg(
  store: SnapshotStore,
  options: StatsServiceOptions
): Promise<{
  sourceKind: "live" | "stale" | "unavailable";
  stats: NormalizedPlatformStatsRecord | null;
  dailyActivityDays: PlatformActivityDay[];
  health: ProviderHealthRecord;
}> {
  const now = options.now ?? new Date();
  const attemptIso = now.toISOString();
  const handle = PROFILE.platformHandles.geeksforgeeks;
  const profileUrl =
    PROFILE.socials.find((s) => s.platform === "geeksforgeeks")?.url ??
    `https://www.geeksforgeeks.org/profile/${handle}`;

  const previous = await store.get(SNAPSHOT_KEYS.geeksforgeeks, PersistedGfgSchema);

  try {
    const fresh = await fetchLiveGfgStats({
      handle,
      profileUrl,
      fetchImpl: options.fetchImpl,
      now,
    });

    const health: ProviderHealthRecord = {
      lastAttemptAt: attemptIso,
      lastSuccessAt: attemptIso,
      lastStatus: "fresh",
      lastError: null,
    };

    await store.set(SNAPSHOT_KEYS.geeksforgeeks, {
      stats: fresh.stats,
      dailyActivityDays: fresh.dailyActivityDays,
      health,
    });

    return {
      sourceKind: "live",
      stats: fresh.stats,
      dailyActivityDays: fresh.dailyActivityDays,
      health,
    };
  } catch (error) {
    const sanitizedError = sanitizeProviderErrorMessage(error);

    if (previous) {
      const updatedHealth: ProviderHealthRecord = {
        lastAttemptAt: attemptIso,
        lastSuccessAt: previous.health.lastSuccessAt,
        lastStatus: "stale",
        lastError: sanitizedError,
      };
      await store.set(SNAPSHOT_KEYS.geeksforgeeks, {
        ...previous,
        health: updatedHealth,
      });
      return {
        sourceKind: "stale",
        stats: {
          ...previous.stats,
          dataState: "stale",
          cacheStatus: "stale",
          errorMessage: sanitizedError,
        },
        dailyActivityDays: previous.dailyActivityDays.map((d) => ({
          ...d,
          source: "cached",
        })),
        health: updatedHealth,
      };
    }

    return {
      sourceKind: "unavailable",
      stats: null,
      dailyActivityDays: [],
      health: {
        lastAttemptAt: attemptIso,
        lastSuccessAt: null,
        lastStatus: "unavailable",
        lastError: sanitizedError,
      },
    };
  }
}

async function resolveGitHub(
  store: SnapshotStore,
  options: StatsServiceOptions
): Promise<{
  github: GitHubStatsEnvelope;
  health: ProviderHealthRecord;
}> {
  const now = options.now ?? new Date();
  const attemptIso = now.toISOString();
  const handle = PROFILE.platformHandles.github;
  const profileUrl =
    PROFILE.socials.find((s) => s.platform === "github")?.url ??
    `https://github.com/${handle}`;

  const previous = await store.get(SNAPSHOT_KEYS.github, PersistedGitHubSchema);

  try {
    const github = await fetchLiveGitHubStats({
      handle,
      previousSnapshot: previous?.github,
      token: options.githubToken,
      fetchImpl: options.fetchImpl,
      now,
    });

    const health: ProviderHealthRecord = {
      lastAttemptAt: attemptIso,
      lastSuccessAt: attemptIso,
      lastStatus: "fresh",
      lastError: null,
    };

    await store.set(SNAPSHOT_KEYS.github, {
      github,
      health,
    });

    return { github, health };
  } catch (error) {
    const sanitizedError = sanitizeProviderErrorMessage(error);

    if (previous) {
      const updatedHealth: ProviderHealthRecord = {
        lastAttemptAt: attemptIso,
        lastSuccessAt: previous.health.lastSuccessAt,
        lastStatus: "stale",
        lastError: sanitizedError,
      };
      await store.set(SNAPSHOT_KEYS.github, {
        ...previous,
        health: updatedHealth,
      });
      return {
        github: {
          ...previous.github,
          dataState: "stale",
          cacheStatus: "stale",
          errorMessage: sanitizedError,
        },
        health: updatedHealth,
      };
    }

    return {
      github: createUnavailableGitHubEnvelope({
        handle,
        profileUrl,
        errorMessage: sanitizedError,
      }),
      health: {
        lastAttemptAt: attemptIso,
        lastSuccessAt: null,
        lastStatus: "unavailable",
        lastError: sanitizedError,
      },
    };
  }
}

function makeUnavailableRecordFromBaseline(
  baseline: NormalizedPlatformStatsRecord,
  errorMessage: string | null
): NormalizedPlatformStatsRecord {
  return NormalizedPlatformStatsRecordSchema.parse({
    ...baseline,
    dataState: "unavailable",
    solvedCount: null,
    solvedDisplayValue: "Unavailable",
    qualifier: "unavailable",
    updatedAt: null,
    snapshotDate: null,
    cacheStatus: "miss",
    sourceNote: `${baseline.platformName} live provider unavailable; historical November 30, 2026 baseline was ${baseline.solvedDisplayValue}.`,
    errorMessage: errorMessage ?? "Provider currently unavailable.",
    secondaryMetric: undefined,
    historyCompleteness: "snapshot-fallback",
  });
}

async function computePortfolioStatisticsUncached(
  options: StatsServiceOptions = {}
): Promise<LivePortfolioStatisticsBundle> {
  const store = options.store ?? createConfiguredSnapshotStore();
  const baselineMap = createHistoricalBaselineMap();
  const now = options.now ?? new Date();

  const runCachedOrDirect = <T>(
    keyParts: string[],
    tags: string[],
    ttl: number,
    fn: () => Promise<T>
  ) =>
    options.bypassCache
      ? fn()
      : runWithNextCache(keyParts, tags, ttl, () =>
          coalesceInFlight(keyParts.join(":"), fn)
        );

  const [lcRes, cfRes, gfgRes, ghRes] = await Promise.all([
    runCachedOrDirect(
      ["stats", "leetcode", PROFILE.platformHandles.leetcode],
      [STATS_CACHE_TAGS.all, STATS_CACHE_TAGS.leetcode],
      STATS_CACHE_TTL_SECONDS.leetcode,
      () => resolveLeetCode(store, options)
    ),
    runCachedOrDirect(
      ["stats", "codeforces", PROFILE.platformHandles.codeforces],
      [STATS_CACHE_TAGS.all, STATS_CACHE_TAGS.codeforces],
      STATS_CACHE_TTL_SECONDS.codeforces,
      () => resolveCodeforces(store, options)
    ),
    runCachedOrDirect(
      ["stats", "geeksforgeeks", PROFILE.platformHandles.geeksforgeeks],
      [STATS_CACHE_TAGS.all, STATS_CACHE_TAGS.geeksforgeeks],
      STATS_CACHE_TTL_SECONDS.geeksforgeeks,
      () => resolveGfg(store, options)
    ),
    runCachedOrDirect(
      ["stats", "github", PROFILE.platformHandles.github],
      [STATS_CACHE_TAGS.all, STATS_CACHE_TAGS.github],
      STATS_CACHE_TTL_SECONDS.github,
      () => resolveGitHub(store, options)
    ),
  ]);

  const anyDsaHasLiveOrStale =
    lcRes.stats !== null || cfRes.stats !== null || gfgRes.stats !== null;

  const chooseRecord = (
    platform: CodingPlatformId,
    resolved: {
      stats: NormalizedPlatformStatsRecord | null;
      health: ProviderHealthRecord;
    }
  ): NormalizedPlatformStatsRecord => {
    if (resolved.stats) {
      return resolved.stats;
    }
    const baseline = baselineMap.get(platform)!;
    if (!anyDsaHasLiveOrStale) {
      // Cold fallback when all 3 providers are unreachable -> November 30, 2026 historical baseline (371+).
      return {
        ...baseline,
        errorMessage: resolved.health.lastError,
      };
    }
    // Partial failure when other live/stale providers succeeded -> explicit Unavailable (never silently 0 or mixed date).
    return makeUnavailableRecordFromBaseline(baseline, resolved.health.lastError);
  };

  const lcRecord = chooseRecord("leetcode", lcRes);
  const cfRecord = chooseRecord("codeforces", cfRes);
  const gfgRecord = chooseRecord("geeksforgeeks", gfgRes);

  const allDailyDays: PlatformActivityDay[] = [
    ...lcRes.dailyActivityDays,
    ...cfRes.dailyActivityDays,
    ...gfgRes.dailyActivityDays,
  ];

  const { dateKey: currentKolkataDateKey } = getCurrentKolkataDateAndYear(now);
  const endDateKey =
    allDailyDays.length > 0 || anyDsaHasLiveOrStale
      ? currentKolkataDateKey
      : HISTORICAL_SNAPSHOT_ANCHOR_DATE;

  // Clip future/stale outlier dates safely up to endDateKey inside rolling 365-day window
  const boundedDailyDays = allDailyDays.filter((d) => d.date <= endDateKey);

  const showcase = resolveDynamicShowcaseData({
    platformStats: [lcRecord, cfRecord, gfgRecord],
    dailyActivityDays: boundedDailyDays,
    dailyAvailabilityByPlatform: {
      leetcode: lcRes.dailyActivityDays.length > 0 && lcRes.sourceKind !== "unavailable",
      codeforces:
        cfRes.dailyActivityDays.length > 0 && cfRes.sourceKind !== "unavailable",
      geeksforgeeks:
        gfgRes.dailyActivityDays.length > 0 && gfgRes.sourceKind !== "unavailable",
    },
    endDateKey,
  });

  const adjustHealthStatus = (
    res: { sourceKind: "live" | "stale" | "unavailable"; health: ProviderHealthRecord }
  ): ProviderHealthRecord => {
    if (!anyDsaHasLiveOrStale && res.sourceKind === "unavailable") {
      return {
        ...res.health,
        lastStatus: "historical-fallback",
      };
    }
    return res.health;
  };

  return {
    showcase,
    github: ghRes.github,
    codeforcesRatingHistory: cfRes.ratingHistory,
    health: {
      leetcode: adjustHealthStatus(lcRes),
      codeforces: adjustHealthStatus(cfRes),
      geeksforgeeks: adjustHealthStatus(gfgRes),
      github: ghRes.health,
    },
    snapshotBackend: store.backend,
  };
}

export async function getLivePortfolioStatistics(
  options: StatsServiceOptions = {}
): Promise<LivePortfolioStatisticsBundle> {
  return computePortfolioStatisticsUncached(options);
}

export async function refreshAllStatsNow(
  options: Omit<StatsServiceOptions, "bypassCache"> = {}
): Promise<LivePortfolioStatisticsBundle> {
  return computePortfolioStatisticsUncached({
    ...options,
    bypassCache: true,
  });
}
