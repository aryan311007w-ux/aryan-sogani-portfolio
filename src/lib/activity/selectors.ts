import type { HistoricalPlatformBaseline, SocialLink } from "@/lib/schemas";
import {
  aggregatePlatformActivityDays,
  computeHistoricalProblemSolvingSummary,
  resolveDynamicProblemSolvingSummary,
} from "./aggregation";
import {
  ACTIVITY_TIMEZONE,
  HISTORICAL_SNAPSHOT_ANCHOR_DATE,
} from "./dates";
import {
  expandCompactHeatmapActivity,
  getFilterHasAnyAvailableDay,
  getHeatmapCellPresentation,
  HEATMAP_FILTER_OPTIONS,
  serializeCompactHeatmapActivity,
  type CompactDayEntry,
  type CompactHeatmapActivityPayload,
  type HeatmapCellPresentation,
  type HeatmapFilterMode,
} from "./presentation";
import {
  PLATFORM_METRIC_CONFIG,
  ProblemSolvingShowcaseDataSchema,
  type ActivitySourceStatus,
  type CodingPlatformId,
  type NormalizedPlatformStatsRecord,
  type PlatformActivityDay,
  type PlatformStatsFreshnessState,
  type ProblemSolvingShowcaseData,
  type ProviderSyncState,
} from "./schemas";

export {
  expandCompactHeatmapActivity,
  getFilterHasAnyAvailableDay,
  getHeatmapCellPresentation,
  HEATMAP_FILTER_OPTIONS,
  serializeCompactHeatmapActivity,
  type CompactDayEntry,
  type CompactHeatmapActivityPayload,
  type HeatmapCellPresentation,
  type HeatmapFilterMode,
};

function mapStatsStateToSourceStatus(
  state: PlatformStatsFreshnessState
): ActivitySourceStatus {
  switch (state) {
    case "fresh":
      return "live";
    case "stale":
      return "cached";
    case "historical-fallback":
      return "not-synced";
    case "unavailable":
      return "unavailable";
  }
}

export function resolveDynamicShowcaseData(input: {
  platformStats: readonly NormalizedPlatformStatsRecord[];
  dailyActivityDays?: readonly PlatformActivityDay[];
  dailyAvailabilityByPlatform?: Partial<Record<CodingPlatformId, boolean>>;
  endDateKey?: string;
}): ProblemSolvingShowcaseData {
  const summary = resolveDynamicProblemSolvingSummary(input.platformStats);
  const dailyDays = input.dailyActivityDays ?? [];
  const endDateKey =
    input.endDateKey ?? summary.snapshotDate ?? HISTORICAL_SNAPSHOT_ANCHOR_DATE;

  const byPlatform = new Map(summary.platforms.map((p) => [p.platform, p]));

  const makeProviderState = (platform: CodingPlatformId): ProviderSyncState => {
    const stats = byPlatform.get(platform)!;
    const config = PLATFORM_METRIC_CONFIG[platform];
    const hasDaily =
      input.dailyAvailabilityByPlatform?.[platform] ??
      dailyDays.some((d) => d.platform === platform && d.available);

    return {
      platform,
      platformName: stats.platformName,
      handle: stats.handle,
      profileUrl: stats.profileUrl,
      metricKind: config.metricKind,
      metricLabel: config.metricLabel,
      status: hasDaily ? mapStatsStateToSourceStatus(stats.dataState) : stats.dataState === "unavailable" ? "unavailable" : "not-synced",
      available: hasDaily,
      totalsAvailable: stats.dataState !== "unavailable" && stats.solvedCount !== null,
      cacheStatus: stats.cacheStatus,
      syncedAt: stats.updatedAt,
      lastKnownGoodAt: stats.lastKnownGoodAt,
      errorMessage: stats.errorMessage,
      disclosure: config.futureSourceNote,
    };
  };

  const providers: Record<CodingPlatformId, ProviderSyncState> = {
    leetcode: makeProviderState("leetcode"),
    codeforces: makeProviderState("codeforces"),
    geeksforgeeks: makeProviderState("geeksforgeeks"),
  };

  const days = aggregatePlatformActivityDays({
    days: dailyDays,
    providers,
    endDateKey,
    totalDays: 365,
  });

  const hasAnyDailyData = days.some(
    (d) =>
      d.leetcode.available ||
      d.codeforces.available ||
      d.geeksforgeeks.available
  );

  return ProblemSolvingShowcaseDataSchema.parse({
    timezone: ACTIVITY_TIMEZONE,
    anchorDate: endDateKey,
    summary,
    providers,
    days,
    hasAnyDailyData,
  });
}

/**
 * Deterministic Milestone 4 production builder.
 * Normalizes verified November 30, 2026 baselines through the three platform stats
 * providers with zero live network calls and zero fabricated daily heatmap records.
 */
export function buildProductionProblemSolvingData(
  baselines: readonly HistoricalPlatformBaseline[],
  socials: readonly SocialLink[]
): ProblemSolvingShowcaseData {
  const summary = computeHistoricalProblemSolvingSummary(baselines, { socials });
  return resolveDynamicShowcaseData({
    platformStats: summary.platforms,
    dailyActivityDays: [],
    dailyAvailabilityByPlatform: {
      leetcode: false,
      codeforces: false,
      geeksforgeeks: false,
    },
    endDateKey: summary.snapshotDate ?? HISTORICAL_SNAPSHOT_ANCHOR_DATE,
  });
}
