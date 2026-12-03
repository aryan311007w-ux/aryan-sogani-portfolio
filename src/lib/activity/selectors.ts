import type { HistoricalPlatformBaseline, SocialLink } from "@/lib/schemas";
import {
  aggregatePlatformActivityDays,
  computeHistoricalProblemSolvingSummary,
  resolveDynamicProblemSolvingSummary,
} from "./aggregation";
import {
  ACTIVITY_TIMEZONE,
  formatShortHumanDate,
  HISTORICAL_SNAPSHOT_ANCHOR_DATE,
} from "./dates";
import {
  PLATFORM_METRIC_CONFIG,
  ProblemSolvingShowcaseDataSchema,
  type ActivitySourceStatus,
  type CodingPlatformId,
  type CrossPlatformActivityDay,
  type NormalizedPlatformStatsRecord,
  type PlatformActivityDay,
  type PlatformDailyCellState,
  type PlatformStatsFreshnessState,
  type ProblemSolvingShowcaseData,
  type ProviderSyncState,
} from "./schemas";

export type HeatmapFilterMode = "all" | CodingPlatformId;

export const HEATMAP_FILTER_OPTIONS: readonly {
  id: HeatmapFilterMode;
  label: string;
  shortLabel: string;
  metricDescription: string;
}[] = [
  {
    id: "all",
    label: "All Platforms",
    shortLabel: "All (0–3)",
    metricDescription:
      "Number of distinct platforms with recorded daily activity (0 to 3 platforms/day).",
  },
  {
    id: "leetcode",
    label: "LeetCode",
    shortLabel: "LeetCode",
    metricDescription:
      "LeetCode daily submissions from public userCalendar.submissionCalendar (submission events, not guaranteed unique solves).",
  },
  {
    id: "codeforces",
    label: "Codeforces",
    shortLabel: "Codeforces",
    metricDescription:
      "Codeforces daily submissions counted by creationTimeSeconds in user.status (not unique solved problems).",
  },
  {
    id: "geeksforgeeks",
    label: "GeeksforGeeks",
    shortLabel: "GFG",
    metricDescription:
      "GeeksforGeeks solved-problem timestamps via isolated best-effort adapter (no official public stats API).",
  },
];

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

export interface HeatmapCellPresentation {
  date: string;
  humanDate: string;
  level: "unavailable" | 0 | 1 | 2 | 3 | 4;
  patternSymbol: string;
  headlineValue: string;
  accessibleSummary: string;
}

function formatSinglePlatformValueText(cell: PlatformDailyCellState): string {
  if (!cell.available || cell.value === null) {
    return cell.source === "unavailable"
      ? "Unavailable (provider error)"
      : "Awaiting Milestone 5 live sync";
  }
  return String(cell.value);
}

function mapSingleMetricToLevel(
  cell: PlatformDailyCellState
): "unavailable" | 0 | 1 | 2 | 3 | 4 {
  if (!cell.available || cell.value === null) {
    return "unavailable";
  }
  if (cell.value === 0) return 0;
  if (cell.value <= 2) return 1;
  if (cell.value <= 4) return 2;
  if (cell.value <= 7) return 3;
  return 4;
}

export function getHeatmapCellPresentation(
  day: CrossPlatformActivityDay,
  filterMode: HeatmapFilterMode
): HeatmapCellPresentation {
  const humanDate = formatShortHumanDate(day.date);

  if (filterMode === "all") {
    const anyAvailable =
      day.leetcode.available ||
      day.codeforces.available ||
      day.geeksforgeeks.available;

    if (!anyAvailable) {
      return {
        date: day.date,
        humanDate,
        level: "unavailable",
        patternSymbol: "·",
        headlineValue: "Awaiting Milestone 5 live sync",
        accessibleSummary: `${humanDate} (Asia/Kolkata): Daily activity not yet synchronized in Milestone 4. Live provider feeds connect in Milestone 5.`,
      };
    }

    const level = Math.min(3, Math.max(0, day.activePlatformCount)) as
      | 0
      | 1
      | 2
      | 3;
    const lcText = formatSinglePlatformValueText(day.leetcode);
    const cfText = formatSinglePlatformValueText(day.codeforces);
    const gfgText = formatSinglePlatformValueText(day.geeksforgeeks);

    return {
      date: day.date,
      humanDate,
      level,
      patternSymbol: String(day.activePlatformCount),
      headlineValue: `${day.activePlatformCount} of 3 active platforms`,
      accessibleSummary: `${humanDate} (Asia/Kolkata): ${day.activePlatformCount} of 3 platforms active. ${day.leetcode.metricLabel}: ${lcText}; ${day.codeforces.metricLabel}: ${cfText}; ${day.geeksforgeeks.metricLabel}: ${gfgText}.`,
    };
  }

  const cell = day[filterMode];
  const level = mapSingleMetricToLevel(cell);

  if (level === "unavailable") {
    return {
      date: day.date,
      humanDate,
      level: "unavailable",
      patternSymbol: "·",
      headlineValue: formatSinglePlatformValueText(cell),
      accessibleSummary: `${humanDate} (Asia/Kolkata): ${cell.metricLabel} — ${formatSinglePlatformValueText(cell)}.`,
    };
  }

  return {
    date: day.date,
    humanDate,
    level,
    patternSymbol: cell.value === 0 ? "0" : String(cell.value),
    headlineValue: `${cell.metricLabel}: ${cell.value}`,
    accessibleSummary: `${humanDate} (Asia/Kolkata): ${cell.metricLabel}: ${cell.value}.`,
  };
}

export function getFilterHasAnyAvailableDay(
  days: readonly CrossPlatformActivityDay[],
  filterMode: HeatmapFilterMode
): boolean {
  if (filterMode === "all") {
    return days.some(
      (d) =>
        d.leetcode.available ||
        d.codeforces.available ||
        d.geeksforgeeks.available
    );
  }
  return days.some((d) => d[filterMode].available);
}
