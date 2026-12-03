import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HISTORICAL_STATS } from "@/content/historical-stats";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { VERIFIED_PROFILES } from "@/content/verified-profiles";
import {
  aggregatePlatformActivityDays,
  buildHistoricalProviderSnapshots,
  buildProductionProblemSolvingData,
  buildRollingCalendarModel,
  computeHistoricalProblemSolvingSummary,
  getFilterHasAnyAvailableDay,
  getHeatmapCellPresentation,
  isoTimestampToKolkataDateKey,
  NormalizedPlatformStatsRecordSchema,
  PLATFORM_STATS_PROVIDERS,
  PlatformActivityDayListSchema,
  PlatformActivityDaySchema,
  resolveDynamicProblemSolvingSummary,
  unixSecondsToKolkataDateKey,
  type CodingPlatformId,
  type PlatformActivityDay,
  type ProviderSyncState,
} from "@/lib/activity";

function createTestProviders(
  overrides?: Partial<Record<CodingPlatformId, Partial<ProviderSyncState>>>
): Record<CodingPlatformId, ProviderSyncState> {
  const base: Record<CodingPlatformId, ProviderSyncState> = {
    leetcode: {
      platform: "leetcode",
      platformName: "LeetCode",
      handle: "whitegalaxy4746",
      profileUrl: "https://leetcode.com/u/whitegalaxy4746/",
      metricKind: "leetcode-submissions",
      metricLabel: "LeetCode daily submissions",
      status: "live",
      available: true,
      totalsAvailable: true,
      cacheStatus: "hit",
      syncedAt: "2026-11-30T12:00:00Z",
      lastKnownGoodAt: "2026-11-30T12:00:00Z",
      errorMessage: null,
      disclosure: "Test fixture provider",
    },
    codeforces: {
      platform: "codeforces",
      platformName: "Codeforces",
      handle: "aryan311007w",
      profileUrl: "https://codeforces.com/profile/aryan311007w",
      metricKind: "codeforces-submissions",
      metricLabel: "Codeforces daily submissions",
      status: "live",
      available: true,
      totalsAvailable: true,
      cacheStatus: "hit",
      syncedAt: "2026-11-30T12:00:00Z",
      lastKnownGoodAt: "2026-11-30T12:00:00Z",
      errorMessage: null,
      disclosure: "Test fixture provider",
    },
    geeksforgeeks: {
      platform: "geeksforgeeks",
      platformName: "GeeksforGeeks",
      handle: "aryan31d2xk",
      profileUrl: "https://www.geeksforgeeks.org/profile/aryan31d2xk",
      metricKind: "gfg-solved-timestamps",
      metricLabel: "GeeksforGeeks solved timestamps",
      status: "manual",
      available: true,
      totalsAvailable: true,
      cacheStatus: "hit",
      syncedAt: "2026-11-30T12:00:00Z",
      lastKnownGoodAt: "2026-11-30T12:00:00Z",
      errorMessage: null,
      disclosure: "Test fixture provider",
    },
  };

  if (overrides) {
    for (const key of ["leetcode", "codeforces", "geeksforgeeks"] as const) {
      if (overrides[key]) {
        base[key] = { ...base[key], ...overrides[key] };
      }
    }
  }
  return base;
}

describe("Problem Solving & Activity Contract (Milestone 4)", () => {
  it("Test 1, 2 & 3: computes 371+ historical fallback with November 30, 2026 disclosure, per-platform counting rules, and non-deduplication label", () => {
    const summary = computeHistoricalProblemSolvingSummary(HISTORICAL_STATS);

    assert.equal(summary.aggregateState, "historical-fallback");
    assert.equal(summary.aggregateCount, 371);
    assert.equal(summary.aggregateDisplayValue, "371+");
    assert.equal(summary.aggregateLabel, "Platform-reported solves");
    assert.equal(summary.crossPlatformDeduplication, false);
    assert.equal(summary.snapshotDate, "2026-11-30");
    assert.equal(summary.snapshotHumanDate, "November 30, 2026");
    assert.equal(summary.isLiveSynchronized, false);

    assert.match(summary.honestyDisclosure, /platform-reported solves/i);
    assert.equal(summary.honestyDisclosure.toLowerCase().includes("371 unique"), false);

    const lc = summary.platforms.find((p) => p.platform === "leetcode");
    const cf = summary.platforms.find((p) => p.platform === "codeforces");
    const gfg = summary.platforms.find((p) => p.platform === "geeksforgeeks");

    assert.equal(lc?.solvedDisplayValue, "168+");
    assert.equal(cf?.solvedDisplayValue, "100+");
    assert.equal(cf?.secondaryMetric?.displayValue, "1277");
    assert.equal(gfg?.solvedDisplayValue, "103+");

    // Verify per-platform counting rules & cache policies exist on provider definitions
    assert.match(
      PLATFORM_STATS_PROVIDERS.leetcode.countingRule,
      /accepted problems solved/i
    );
    assert.match(
      PLATFORM_STATS_PROVIDERS.codeforces.countingRule,
      /distinct problems.*accepted \(OK\)/i
    );
    assert.match(
      PLATFORM_STATS_PROVIDERS.geeksforgeeks.countingRule,
      /verified solved-problem count/i
    );
    assert.equal(PLATFORM_STATS_PROVIDERS.codeforces.cachePolicy.cacheTag, "stats:codeforces");
  });

  it("Test Dynamic Aggregate States: dynamically replaces 371+ across FRESH, STALE, PARTIAL, HISTORICAL FALLBACK, and UNAVAILABLE states", () => {
    const baseRecords = buildHistoricalProviderSnapshots(
      HISTORICAL_STATS,
      VERIFIED_PROFILES.links
    );

    // 1. FRESH: all 3 providers return live counts -> replaces 371+ automatically
    const freshSummary = resolveDynamicProblemSolvingSummary(
      baseRecords.map((rec) => {
        const freshCount =
          rec.platform === "leetcode"
            ? 215
            : rec.platform === "codeforces"
              ? 142
              : 118;
        return {
          ...rec,
          dataState: "fresh",
          solvedCount: freshCount,
          solvedDisplayValue: String(freshCount),
          qualifier: "exact",
          updatedAt: "2026-12-04T09:00:00+05:30",
          snapshotDate: "2026-12-04",
          cacheStatus: "hit",
        };
      })
    );
    assert.equal(freshSummary.aggregateState, "fresh");
    assert.equal(freshSummary.aggregateCount, 475);
    assert.equal(freshSummary.aggregateDisplayValue, "475");
    assert.equal(freshSummary.isLiveSynchronized, true);
    assert.equal(freshSummary.unsyncedPlatforms.length, 0);
    assert.equal(freshSummary.honestyDisclosure.includes("371"), false);
    assert.match(freshSummary.honestyDisclosure, /475/);

    // 2. STALE: retained last-known-good count with stale indicator
    const staleSummary = resolveDynamicProblemSolvingSummary(
      baseRecords.map((rec) => {
        const cachedCount =
          rec.platform === "leetcode"
            ? 190
            : rec.platform === "codeforces"
              ? 120
              : 110;
        return {
          ...rec,
          dataState: rec.platform === "codeforces" ? "stale" : "fresh",
          solvedCount: cachedCount,
          solvedDisplayValue: String(cachedCount),
          qualifier: "exact",
          updatedAt: "2026-12-03T18:00:00Z",
          snapshotDate: "2026-12-03",
          cacheStatus: rec.platform === "codeforces" ? "stale" : "hit",
        };
      })
    );
    assert.equal(staleSummary.aggregateState, "stale");
    assert.equal(staleSummary.aggregateCount, 420);
    assert.equal(staleSummary.aggregateDisplayValue, "420");
    assert.deepEqual(staleSummary.stalePlatforms, ["codeforces"]);

    // 3. PARTIAL: 1 provider unavailable -> sum synced providers & identify missing one (never count as 0)
    const partialSummary = resolveDynamicProblemSolvingSummary(
      baseRecords.map((rec) => {
        if (rec.platform === "geeksforgeeks") {
          return {
            ...rec,
            dataState: "unavailable",
            solvedCount: null,
            solvedDisplayValue: "Unavailable",
            qualifier: "unavailable",
            updatedAt: null,
            snapshotDate: null,
            cacheStatus: "miss",
            errorMessage: "Adapter disabled or upstream timeout",
          };
        }
        const count = rec.platform === "leetcode" ? 200 : 130;
        return {
          ...rec,
          dataState: "fresh",
          solvedCount: count,
          solvedDisplayValue: String(count),
          qualifier: "exact",
          updatedAt: "2026-12-04T08:00:00Z",
          snapshotDate: "2026-12-04",
          cacheStatus: "hit",
        };
      })
    );
    assert.equal(partialSummary.aggregateState, "partial");
    assert.equal(partialSummary.aggregateCount, 330);
    assert.deepEqual(partialSummary.syncedPlatforms, ["leetcode", "codeforces"]);
    assert.deepEqual(partialSummary.unsyncedPlatforms, ["geeksforgeeks"]);
    assert.match(partialSummary.honestyDisclosure, /GeeksforGeeks/);

    // 4. UNAVAILABLE: all 3 fail -> no fake zero total
    const unavailableSummary = resolveDynamicProblemSolvingSummary(
      baseRecords.map((rec) => ({
        ...rec,
        dataState: "unavailable",
        solvedCount: null,
        solvedDisplayValue: "Unavailable",
        qualifier: "unavailable",
        updatedAt: null,
        snapshotDate: null,
        cacheStatus: "miss",
        errorMessage: "Provider unavailable",
      }))
    );
    assert.equal(unavailableSummary.aggregateState, "unavailable");
    assert.equal(unavailableSummary.aggregateCount, null);
    assert.equal(unavailableSummary.aggregateDisplayValue, "Unavailable");
    assert.equal(unavailableSummary.lastUpdatedAt, null);

    // Schema must reject an unavailable record pretending solvedCount is 0
    assert.equal(
      NormalizedPlatformStatsRecordSchema.safeParse({
        ...baseRecords[0]!,
        dataState: "unavailable",
        solvedCount: 0,
        qualifier: "exact",
      }).success,
      false
    );
  });

  it("Test 4 & 9: production builder contains zero fabricated daily heatmap data and renders clean empty state", () => {
    const data = buildProductionProblemSolvingData(
      PORTFOLIO_DATASET.historicalBaselines,
      VERIFIED_PROFILES.links
    );

    assert.equal(data.hasAnyDailyData, false);
    assert.equal(data.summary.aggregateState, "historical-fallback");
    assert.equal(data.days.length, 365);
    assert.equal(getFilterHasAnyAvailableDay(data.days, "all"), false);

    for (const day of data.days) {
      assert.equal(day.activePlatformCount, 0);
      assert.equal(day.leetcode.available, false);
      assert.equal(day.leetcode.value, null);
      assert.equal(day.codeforces.available, false);
      assert.equal(day.codeforces.value, null);
      assert.equal(day.geeksforgeeks.available, false);
      assert.equal(day.geeksforgeeks.value, null);
    }

    const lastDay = data.days[data.days.length - 1]!;
    const presentation = getHeatmapCellPresentation(lastDay, "all");
    assert.equal(presentation.level, "unavailable");
    assert.match(presentation.accessibleSummary, /not yet synchronized/i);
  });

  it("Test 5, 6 & 7: aggregates activePlatformCount (0..3) without adding unlike daily metrics, supports single filters and exact metric labels", () => {
    const providers = createTestProviders();
    const fixtureDays: PlatformActivityDay[] = [
      {
        date: "2026-11-28",
        platform: "leetcode",
        value: 4,
        metricKind: "leetcode-submissions",
        source: "live",
        fetchedAt: "2026-11-30T12:00:00Z",
        available: true,
      },
      {
        date: "2026-11-29",
        platform: "leetcode",
        value: 2,
        metricKind: "leetcode-submissions",
        source: "live",
        fetchedAt: "2026-11-30T12:00:00Z",
        available: true,
      },
      {
        date: "2026-11-29",
        platform: "codeforces",
        value: 5,
        metricKind: "codeforces-submissions",
        source: "live",
        fetchedAt: "2026-11-30T12:00:00Z",
        available: true,
      },
      {
        date: "2026-11-30",
        platform: "leetcode",
        value: 1,
        metricKind: "leetcode-submissions",
        source: "live",
        fetchedAt: "2026-11-30T12:00:00Z",
        available: true,
      },
      {
        date: "2026-11-30",
        platform: "codeforces",
        value: 3,
        metricKind: "codeforces-submissions",
        source: "live",
        fetchedAt: "2026-11-30T12:00:00Z",
        available: true,
      },
      {
        date: "2026-11-30",
        platform: "geeksforgeeks",
        value: 2,
        metricKind: "gfg-solved-timestamps",
        source: "manual",
        fetchedAt: "2026-11-30T12:00:00Z",
        available: true,
      },
    ];

    const days = aggregatePlatformActivityDays({
      days: fixtureDays,
      providers,
      endDateKey: "2026-11-30",
      totalDays: 365,
    });

    assert.equal(days.length, 365);

    const nov27 = days.find((d) => d.date === "2026-11-27")!;
    const nov28 = days.find((d) => d.date === "2026-11-28")!;
    const nov29 = days.find((d) => d.date === "2026-11-29")!;
    const nov30 = days.find((d) => d.date === "2026-11-30")!;

    assert.equal(nov27.activePlatformCount, 0);
    assert.equal(nov28.activePlatformCount, 1);
    assert.equal(nov29.activePlatformCount, 2);
    assert.equal(nov30.activePlatformCount, 3);

    const allModeNov29 = getHeatmapCellPresentation(nov29, "all");
    assert.equal(allModeNov29.level, 2);
    assert.equal(allModeNov29.headlineValue, "2 of 3 active platforms");
    assert.match(allModeNov29.accessibleSummary, /LeetCode daily submissions: 2/i);
    assert.match(allModeNov29.accessibleSummary, /Codeforces daily submissions: 5/i);
    assert.match(allModeNov29.accessibleSummary, /GeeksforGeeks solved timestamps: 0/i);

    const lcOnlyNov29 = getHeatmapCellPresentation(nov29, "leetcode");
    assert.equal(lcOnlyNov29.headlineValue, "LeetCode daily submissions: 2");
    assert.equal(lcOnlyNov29.level, 1);

    const cfOnlyNov29 = getHeatmapCellPresentation(nov29, "codeforces");
    assert.equal(cfOnlyNov29.headlineValue, "Codeforces daily submissions: 5");
    assert.equal(cfOnlyNov29.level, 3);

    const gfgOnlyNov30 = getHeatmapCellPresentation(nov30, "geeksforgeeks");
    assert.equal(gfgOnlyNov30.headlineValue, "GeeksforGeeks solved timestamps: 2");
    assert.equal(gfgOnlyNov30.level, 1);
  });

  it("Test 8: handles missing/failed provider data honestly without converting errors into zero solves", () => {
    const partialProviders = createTestProviders({
      geeksforgeeks: {
        status: "unavailable",
        available: false,
        totalsAvailable: false,
        cacheStatus: "miss",
        syncedAt: null,
        errorMessage: "GFG endpoint disabled",
      },
    });

    const days = aggregatePlatformActivityDays({
      days: [
        {
          date: "2026-11-30",
          platform: "leetcode",
          value: 2,
          metricKind: "leetcode-submissions",
          source: "live",
          fetchedAt: "2026-11-30T12:00:00Z",
          available: true,
        },
      ],
      providers: partialProviders,
      endDateKey: "2026-11-30",
      totalDays: 365,
    });

    const nov30 = days.find((d) => d.date === "2026-11-30")!;
    assert.equal(nov30.activePlatformCount, 1);
    assert.equal(nov30.geeksforgeeks.available, false);
    assert.equal(nov30.geeksforgeeks.value, null);

    assert.equal(getFilterHasAnyAvailableDay(days, "geeksforgeeks"), false);
    const gfgCell = getHeatmapCellPresentation(nov30, "geeksforgeeks");
    assert.equal(gfgCell.level, "unavailable");
    assert.match(gfgCell.headlineValue, /Unavailable/);

    const partialSummary = computeHistoricalProblemSolvingSummary(HISTORICAL_STATS, {
      overrides: {
        leetcode: {
          dataState: "fresh",
          solvedCount: 175,
          updatedAt: "2026-12-04T08:00:00Z",
          snapshotDate: "2026-12-04",
          cacheStatus: "hit",
        },
        codeforces: {
          dataState: "fresh",
          solvedCount: 105,
          updatedAt: "2026-12-04T08:00:00Z",
          snapshotDate: "2026-12-04",
          cacheStatus: "hit",
        },
        geeksforgeeks: {
          dataState: "unavailable",
          updatedAt: null,
          snapshotDate: null,
          cacheStatus: "miss",
          errorMessage: "GFG unavailable",
        },
      },
    });
    assert.equal(partialSummary.aggregateState, "partial");
    assert.equal(partialSummary.aggregateCount, 280);
    assert.deepEqual(partialSummary.unsyncedPlatforms, ["geeksforgeeks"]);
    assert.equal(
      partialSummary.platforms.find((p) => p.platform === "geeksforgeeks")
        ?.solvedDisplayValue,
      "Unavailable"
    );
  });

  it("Test 10 & 11: rejects invalid calendar dates, negative counts, mismatched metrics, and duplicate daily records", () => {
    assert.equal(
      PlatformActivityDaySchema.safeParse({
        date: "2026-02-30",
        platform: "leetcode",
        value: 2,
        metricKind: "leetcode-submissions",
        source: "live",
        fetchedAt: "2026-11-30T12:00:00Z",
        available: true,
      }).success,
      false
    );

    assert.equal(
      PlatformActivityDaySchema.safeParse({
        date: "2026-11-30",
        platform: "leetcode",
        value: -1,
        metricKind: "leetcode-submissions",
        source: "live",
        fetchedAt: "2026-11-30T12:00:00Z",
        available: true,
      }).success,
      false
    );

    assert.equal(
      PlatformActivityDaySchema.safeParse({
        date: "2026-11-30",
        platform: "leetcode",
        value: 3,
        metricKind: "codeforces-submissions",
        source: "live",
        fetchedAt: "2026-11-30T12:00:00Z",
        available: true,
      }).success,
      false
    );

    assert.equal(
      PlatformActivityDayListSchema.safeParse([
        {
          date: "2026-11-30",
          platform: "codeforces",
          value: 1,
          metricKind: "codeforces-submissions",
          source: "live",
          fetchedAt: "2026-11-30T12:00:00Z",
          available: true,
        },
        {
          date: "2026-11-30",
          platform: "codeforces",
          value: 2,
          metricKind: "codeforces-submissions",
          source: "live",
          fetchedAt: "2026-11-30T12:00:00Z",
          available: true,
        },
      ]).success,
      false
    );
  });

  it("Test 12: normalizes timestamps deterministically in Asia/Kolkata timezone and aligns 365-day rolling calendar", () => {
    assert.equal(isoTimestampToKolkataDateKey("2026-11-29T18:29:59Z"), "2026-11-29");
    assert.equal(isoTimestampToKolkataDateKey("2026-11-29T18:30:00Z"), "2026-11-30");

    const epochSec = Math.floor(Date.parse("2026-11-29T18:30:00Z") / 1000);
    assert.equal(unixSecondsToKolkataDateKey(epochSec), "2026-11-30");

    const rolling = buildRollingCalendarModel("2026-11-30", 365);
    assert.equal(rolling.totalDays, 365);
    assert.equal(rolling.startDate, "2025-12-01");
    assert.equal(rolling.endDate, "2026-11-30");
    assert.equal(rolling.timezone, "Asia/Kolkata");
    assert.ok(rolling.monthHeaders.length >= 11);
  });
});
