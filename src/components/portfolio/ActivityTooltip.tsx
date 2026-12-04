"use client";

import {
  formatShortHumanDate,
  type CodingPlatformId,
  type CrossPlatformActivityDay,
  type HeatmapFilterMode,
  type PlatformDailyCellState,
} from "@/lib/activity/presentation";

interface ActivityTooltipProps {
  day: CrossPlatformActivityDay | null;
  filterMode: HeatmapFilterMode;
}

const PLATFORM_NAMES: Record<CodingPlatformId, string> = {
  leetcode: "LeetCode",
  codeforces: "Codeforces",
  geeksforgeeks: "GeeksforGeeks",
};

function formatShortMetricCount(
  platform: CodingPlatformId,
  cell: PlatformDailyCellState
): string {
  if (!cell.available || cell.value === null) {
    return cell.source === "unavailable" ? "Unavailable" : "Not synced";
  }
  if (platform === "geeksforgeeks") {
    return `${cell.value} solved`;
  }
  return `${cell.value} ${cell.value === 1 ? "submission" : "submissions"}`;
}

export function ActivityTooltip({ day, filterMode }: ActivityTooltipProps) {
  if (!day) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-[82px] border border-hairline bg-subtle/40 p-4"
      >
        <p className="tabular-telemetry text-xs text-ink-muted">
          Hover or use arrow keys on the calendar to inspect daily activity
          (Asia/Kolkata).
        </p>
      </div>
    );
  }

  const humanDate = formatShortHumanDate(day.date);

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[82px] border border-hairline bg-subtle/45 p-4 transition-colors"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular-telemetry text-xs font-semibold text-ink">
            {humanDate}
          </span>
          <span className="tabular-telemetry text-[11px] text-ink-muted">
            ({day.date} · Asia/Kolkata)
          </span>
        </div>

        {filterMode === "all" &&
        (day.leetcode.available ||
          day.codeforces.available ||
          day.geeksforgeeks.available) ? (
          <span className="tabular-telemetry text-xs font-medium text-accent">
            {day.activePlatformCount} / 3 active
          </span>
        ) : null}
      </div>

      {filterMode === "all" ? (
        <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(["leetcode", "codeforces", "geeksforgeeks"] as const).map(
            (platform) => (
              <div key={platform}>
                <dt className="tabular-telemetry text-[10px] tracking-wider text-ink-muted uppercase">
                  {PLATFORM_NAMES[platform]}
                </dt>
                <dd className="tabular-telemetry mt-0.5 text-sm font-medium text-ink">
                  {formatShortMetricCount(platform, day[platform])}
                </dd>
              </div>
            )
          )}
        </dl>
      ) : (
        <dl className="mt-3">
          <div>
            <dt className="tabular-telemetry text-[10px] tracking-wider text-ink-muted uppercase">
              {PLATFORM_NAMES[filterMode]}
            </dt>
            <dd className="tabular-telemetry mt-0.5 text-sm font-semibold text-ink">
              {formatShortMetricCount(filterMode, day[filterMode])}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
