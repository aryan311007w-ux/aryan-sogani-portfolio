import {
  buildRollingCalendarModel,
  formatShortHumanDate,
  HISTORICAL_SNAPSHOT_ANCHOR_DATE,
} from "./dates";
import type {
  ActivitySourceStatus,
  CodingPlatformId,
  CrossPlatformActivityDay,
  PlatformDailyCellState,
  ProviderSyncState,
} from "./schemas";

export type {
  ActivitySourceStatus,
  CodingPlatformId,
  CrossPlatformActivityDay,
  PlatformDailyCellState,
  ProviderSyncState,
};
export { buildRollingCalendarModel, formatShortHumanDate, HISTORICAL_SNAPSHOT_ANCHOR_DATE };

export type HeatmapFilterMode = "all" | CodingPlatformId;

export const CLIENT_PLATFORM_METRIC_CONFIG: Record<
  CodingPlatformId,
  {
    displayName: string;
    metricLabel: string;
    metricKind:
      | "leetcode-submissions"
      | "codeforces-submissions"
      | "gfg-solved-timestamps";
  }
> = {
  leetcode: {
    displayName: "LeetCode",
    metricLabel: "Daily submissions (calendar)",
    metricKind: "leetcode-submissions",
  },
  codeforces: {
    displayName: "Codeforces",
    metricLabel: "Daily submissions",
    metricKind: "codeforces-submissions",
  },
  geeksforgeeks: {
    displayName: "GeeksforGeeks",
    metricLabel: "Solved-problem timestamps",
    metricKind: "gfg-solved-timestamps",
  },
};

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

export interface HeatmapCellPresentation {
  date: string;
  humanDate: string;
  level: "unavailable" | 0 | 1 | 2 | 3 | 4;
  patternSymbol: string;
  headlineValue: string;
  accessibleSummary: string;
}

/**
 * Compact wire format for passing 365-day activity data from Server Components to Client Components
 * without duplicating repeated strings and timestamps 365x inside the RSC payload.
 * Tuple: [slotIndex (0..364), lcValueOrNull, cfValueOrNull, gfgValueOrNull]
 */
export type CompactDayEntry = readonly [
  number,
  number | null,
  number | null,
  number | null,
];

export interface CompactHeatmapActivityPayload {
  anchorDate: string;
  totalDays: number;
  entries: readonly CompactDayEntry[];
}

export function serializeCompactHeatmapActivity(
  days: readonly CrossPlatformActivityDay[],
  anchorDate: string
): CompactHeatmapActivityPayload {
  const entries: CompactDayEntry[] = [];
  days.forEach((day, idx) => {
    const lc = day.leetcode.available ? day.leetcode.value : null;
    const cf = day.codeforces.available ? day.codeforces.value : null;
    const gfg = day.geeksforgeeks.available ? day.geeksforgeeks.value : null;
    if ((lc ?? 0) > 0 || (cf ?? 0) > 0 || (gfg ?? 0) > 0) {
      entries.push([idx, lc, cf, gfg]);
    }
  });
  return {
    anchorDate,
    totalDays: days.length || 365,
    entries,
  };
}

export function expandCompactHeatmapActivity(
  compact: CompactHeatmapActivityPayload,
  providers: Record<CodingPlatformId, ProviderSyncState>
): CrossPlatformActivityDay[] {
  const calendar = buildRollingCalendarModel(
    compact.anchorDate,
    compact.totalDays
  );
  const entryByIdx = new Map<number, CompactDayEntry>();
  for (const entry of compact.entries) {
    entryByIdx.set(entry[0], entry);
  }

  const mapSource = (platform: CodingPlatformId): ActivitySourceStatus =>
    providers[platform].status;

  return calendar.slots.map((slot, idx) => {
    const row = entryByIdx.get(idx);
    const makeCell = (
      platform: CodingPlatformId,
      rawVal: number | null
    ): PlatformDailyCellState => {
      const pState = providers[platform];
      const available = pState.available;
      const val = available ? (rawVal ?? 0) : null;
      return {
        value: val,
        metricKind: pState.metricKind,
        metricLabel: pState.metricLabel,
        available,
        source: available ? mapSource(platform) : pState.status,
        fetchedAt: pState.syncedAt,
      };
    };

    const leetcode = makeCell("leetcode", row ? row[1] : 0);
    const codeforces = makeCell("codeforces", row ? row[2] : 0);
    const geeksforgeeks = makeCell("geeksforgeeks", row ? row[3] : 0);

    const activePlatformCount =
      (leetcode.available && (leetcode.value ?? 0) > 0 ? 1 : 0) +
      (codeforces.available && (codeforces.value ?? 0) > 0 ? 1 : 0) +
      (geeksforgeeks.available && (geeksforgeeks.value ?? 0) > 0 ? 1 : 0);

    return {
      date: slot.date,
      humanLabel: slot.humanLabel,
      activePlatformCount,
      leetcode,
      codeforces,
      geeksforgeeks,
      summary: `${activePlatformCount} / 3 platforms active on ${slot.humanLabel}`,
    };
  });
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
