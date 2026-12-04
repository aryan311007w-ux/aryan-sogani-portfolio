"use client";

import {
  formatShortHumanDate,
  type CrossPlatformActivityDay,
  type HeatmapFilterMode,
  type PlatformDailyCellState,
} from "@/lib/activity/presentation";

interface ActivityTooltipProps {
  day: CrossPlatformActivityDay | null;
  filterMode: HeatmapFilterMode;
}

function formatPlatformDailyMetric(cell: PlatformDailyCellState): string {
  if (!cell.available || cell.value === null) {
    return cell.source === "unavailable"
      ? "Unavailable (provider error)"
      : "Not synced (M5)";
  }
  return String(cell.value);
}

export function ActivityTooltip({ day, filterMode }: ActivityTooltipProps) {
  if (!day) {
    return (
      <div
        aria-live="polite"
        className="min-h-[96px] border border-hairline bg-subtle/40 p-4"
      >
        <p className="tabular-telemetry text-xs text-ink-muted">
          Hover or focus any calendar day to inspect recorded daily activity and
          exact metric definitions (Asia/Kolkata).
        </p>
      </div>
    );
  }

  const humanDate = formatShortHumanDate(day.date);

  const selectedCell =
    filterMode === "all" ? null : day[filterMode];

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[96px] border border-hairline bg-subtle/45 p-4 transition-colors"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="tabular-telemetry text-xs font-semibold text-ink">
            {humanDate}
          </span>
          <span className="tabular-telemetry text-[11px] text-ink-muted">
            ({day.date} · Asia/Kolkata)
          </span>
        </div>

        <span className="tabular-telemetry text-xs font-medium text-accent">
          {filterMode === "all"
            ? day.leetcode.available ||
              day.codeforces.available ||
              day.geeksforgeeks.available
              ? `${day.activePlatformCount} / 3 active platforms`
              : "Daily feed awaiting Milestone 5 sync"
            : selectedCell
              ? `${selectedCell.metricLabel}: ${formatPlatformDailyMetric(selectedCell)}`
              : "No data"}
        </span>
      </div>

      {filterMode === "all" ? (
        <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="border-l-2 border-hairline-strong pl-2.5">
            <dt className="tabular-telemetry text-[10px] tracking-wider text-ink-muted uppercase">
              Active Platforms
            </dt>
            <dd className="tabular-telemetry mt-0.5 text-sm font-semibold text-ink">
              {day.leetcode.available ||
              day.codeforces.available ||
              day.geeksforgeeks.available
                ? `${day.activePlatformCount} of 3`
                : "Not synced"}
            </dd>
          </div>
          <div>
            <dt className="tabular-telemetry text-[10px] tracking-wider text-ink-muted uppercase">
              {day.leetcode.metricLabel}
            </dt>
            <dd className="tabular-telemetry mt-0.5 text-sm font-medium text-ink">
              {formatPlatformDailyMetric(day.leetcode)}
            </dd>
          </div>
          <div>
            <dt className="tabular-telemetry text-[10px] tracking-wider text-ink-muted uppercase">
              {day.codeforces.metricLabel}
            </dt>
            <dd className="tabular-telemetry mt-0.5 text-sm font-medium text-ink">
              {formatPlatformDailyMetric(day.codeforces)}
            </dd>
          </div>
          <div>
            <dt className="tabular-telemetry text-[10px] tracking-wider text-ink-muted uppercase">
              {day.geeksforgeeks.metricLabel}
            </dt>
            <dd className="tabular-telemetry mt-0.5 text-sm font-medium text-ink">
              {formatPlatformDailyMetric(day.geeksforgeeks)}
            </dd>
          </div>
        </dl>
      ) : selectedCell ? (
        <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <dt className="tabular-telemetry text-[10px] tracking-wider text-ink-muted uppercase">
              Metric Definition
            </dt>
            <dd className="mt-0.5 text-xs font-medium text-ink">
              {selectedCell.metricLabel}
            </dd>
          </div>
          <div>
            <dt className="tabular-telemetry text-[10px] tracking-wider text-ink-muted uppercase">
              Recorded Count
            </dt>
            <dd className="tabular-telemetry mt-0.5 text-sm font-semibold text-ink">
              {formatPlatformDailyMetric(selectedCell)}
            </dd>
          </div>
          <div>
            <dt className="tabular-telemetry text-[10px] tracking-wider text-ink-muted uppercase">
              Feed Status
            </dt>
            <dd className="tabular-telemetry mt-0.5 text-xs text-ink-secondary uppercase">
              {selectedCell.source}
            </dd>
          </div>
        </dl>
      ) : null}
    </div>
  );
}
