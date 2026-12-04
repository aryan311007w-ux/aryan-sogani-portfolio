"use client";

import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import {
  buildRollingCalendarModel,
  CLIENT_PLATFORM_METRIC_CONFIG,
  expandCompactHeatmapActivity,
  getFilterHasAnyAvailableDay,
  getHeatmapCellPresentation,
  HISTORICAL_SNAPSHOT_ANCHOR_DATE,
  type CodingPlatformId,
  type CompactHeatmapActivityPayload,
  type CrossPlatformActivityDay,
  type HeatmapFilterMode,
  type ProviderSyncState,
} from "@/lib/activity/presentation";
import { ActivityTooltip } from "./ActivityTooltip";
import { PlatformActivityFilters } from "./PlatformActivityFilters";

interface CodingActivityHeatmapProps {
  days?: readonly CrossPlatformActivityDay[];
  compactActivity?: CompactHeatmapActivityPayload;
  providers: Record<CodingPlatformId, ProviderSyncState>;
  anchorDate?: string;
  initialFilter?: HeatmapFilterMode;
  filterMode?: HeatmapFilterMode;
  onFilterChange?: (next: HeatmapFilterMode) => void;
}

const WEEKDAY_ROW_LABELS = [
  { row: 0, text: "" },
  { row: 1, text: "Mon" },
  { row: 2, text: "" },
  { row: 3, text: "Wed" },
  { row: 4, text: "" },
  { row: 5, text: "Fri" },
  { row: 6, text: "" },
] as const;

function getLegendSwatchClasses(
  level: "unavailable" | 0 | 1 | 2 | 3 | 4
): string {
  switch (level) {
    case "unavailable":
      return "heatmap-unavailable border border-dashed border-hairline";
    case 0:
      return "border border-hairline bg-surface";
    case 1:
      return "border border-accent/40 bg-accent-soft";
    case 2:
      return "border border-accent/70 bg-accent/45";
    case 3:
      return "border border-accent bg-accent/80";
    case 4:
      return "border border-hairline-strong bg-accent";
  }
}

export function CodingActivityHeatmap({
  days: rawDays,
  compactActivity,
  providers,
  anchorDate = HISTORICAL_SNAPSHOT_ANCHOR_DATE,
  initialFilter = "all",
  filterMode: controlledFilter,
  onFilterChange,
}: CodingActivityHeatmapProps) {
  const [internalFilter, setInternalFilter] =
    useState<HeatmapFilterMode>(initialFilter);
  const activeFilter = controlledFilter ?? internalFilter;

  const setActiveFilter = (next: HeatmapFilterMode) => {
    if (controlledFilter === undefined) {
      setInternalFilter(next);
    }
    onFilterChange?.(next);
  };

  const days = useMemo(() => {
    if (rawDays && rawDays.length > 0) {
      return rawDays;
    }
    if (compactActivity) {
      return expandCompactHeatmapActivity(compactActivity, providers);
    }
    return [];
  }, [rawDays, compactActivity, providers]);

  const effectiveAnchor = compactActivity?.anchorDate ?? anchorDate;

  const calendar = useMemo(
    () => buildRollingCalendarModel(effectiveAnchor, days.length || 365),
    [effectiveAnchor, days.length]
  );
  const startWeekday = calendar.slots[0]?.weekdayIndex ?? 0;

  const dayByDate = useMemo(() => {
    const map = new Map<string, CrossPlatformActivityDay>();
    for (const day of days) {
      map.set(day.date, day);
    }
    return map;
  }, [days]);

  const dateToIndex = useMemo(() => {
    const map = new Map<string, number>();
    calendar.slots.forEach((slot, idx) => map.set(slot.date, idx));
    return map;
  }, [calendar.slots]);

  const cellPresentations = useMemo(() => {
    const levels: ("unavailable" | 0 | 1 | 2 | 3 | 4)[] = [];
    let activeCount = 0;
    for (const slot of calendar.slots) {
      const day = dayByDate.get(slot.date);
      const level = day
        ? getHeatmapCellPresentation(day, activeFilter).level
        : "unavailable";
      levels.push(level);
      if (level !== "unavailable" && level > 0) {
        activeCount += 1;
      }
    }
    return { levels, activeCount };
  }, [calendar.slots, dayByDate, activeFilter]);

  const defaultSelectedDate =
    calendar.slots[calendar.slots.length - 1]?.date ?? effectiveAnchor;
  const [inspectedDate, setInspectedDate] = useState<string>(defaultSelectedDate);
  const lastHoveredDateRef = useRef<string | null>(null);

  const inspectedDay =
    dayByDate.get(inspectedDate) ?? days[days.length - 1] ?? null;
  const inspectedPresentation = useMemo(
    () =>
      inspectedDay
        ? getHeatmapCellPresentation(inspectedDay, activeFilter)
        : null,
    [inspectedDay, activeFilter]
  );

  const hasAnyAvailableDay = useMemo(
    () => getFilterHasAnyAvailableDay(days, activeFilter),
    [days, activeFilter]
  );

  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex =
      dateToIndex.get(inspectedDate) ?? calendar.slots.length - 1;

    let targetIndex: number | null = null;
    switch (event.key) {
      case "ArrowRight":
        targetIndex = Math.min(calendar.slots.length - 1, currentIndex + 7);
        break;
      case "ArrowLeft":
        targetIndex = Math.max(0, currentIndex - 7);
        break;
      case "ArrowDown":
        targetIndex = Math.min(calendar.slots.length - 1, currentIndex + 1);
        break;
      case "ArrowUp":
        targetIndex = Math.max(0, currentIndex - 1);
        break;
      case "Home":
        targetIndex = 0;
        break;
      case "End":
        targetIndex = calendar.slots.length - 1;
        break;
      default:
        return;
    }

    const nextSlot = calendar.slots[targetIndex];
    if (!nextSlot) return;
    event.preventDefault();
    setInspectedDate(nextSlot.date);
  };

  const handleGridClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const dateKey = target.dataset.date;
    if (dateKey && dateToIndex.has(dateKey)) {
      setInspectedDate(dateKey);
    }
  };

  const handleGridMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const dateKey = target.dataset.date;
    if (
      dateKey &&
      lastHoveredDateRef.current !== dateKey &&
      dateToIndex.has(dateKey)
    ) {
      lastHoveredDateRef.current = dateKey;
      setInspectedDate(dateKey);
    }
  };

  const legendItems =
    activeFilter === "all"
      ? [
          { label: "0 active", level: 0 as const },
          { label: "1 platform", level: 1 as const },
          { label: "2 platforms", level: 2 as const },
          { label: "3 platforms", level: 3 as const },
          { label: "Not synced", level: "unavailable" as const },
        ]
      : [
          { label: "0", level: 0 as const },
          { label: "Low (1–2)", level: 1 as const },
          { label: "Mod (3–4)", level: 2 as const },
          { label: "High (5–7)", level: 3 as const },
          { label: "Peak (8+)", level: 4 as const },
          { label: "Not synced", level: "unavailable" as const },
        ];

  const gridAriaLabel = inspectedPresentation
    ? `365-day coding activity calendar filtered by ${activeFilter}. Currently selected: ${inspectedPresentation.accessibleSummary}. Use arrow keys to change date.`
    : `365-day coding activity calendar filtered by ${activeFilter} in ${calendar.timezone} timezone. Use arrow keys to change date.`;

  return (
    <div className="min-w-0 border border-hairline bg-surface p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-5 lg:flex-row lg:items-start">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
              365-Day Coding Activity Calendar
            </h3>
            <MetaLabel tone={hasAnyAvailableDay ? "live" : "baseline"} bordered>
              {hasAnyAvailableDay
                ? "Daily Feed Connected"
                : "Awaiting M5 Live Sync"}
            </MetaLabel>
          </div>
          <p className="tabular-telemetry text-xs text-ink-muted">
            Window: {calendar.startDate} → {calendar.endDate} ({calendar.totalDays}{" "}
            days · Timezone: {calendar.timezone})
          </p>
        </div>

        <PlatformActivityFilters
          activeFilter={activeFilter}
          onChange={setActiveFilter}
        />
      </div>

      <div
        id="coding-heatmap-panel"
        role="tabpanel"
        aria-labelledby={`heatmap-filter-tab-${activeFilter}`}
        className="mt-5 space-y-4"
      >
        {!hasAnyAvailableDay ? (
          <div className="flex flex-col justify-between gap-2 border border-status-baseline/35 bg-subtle/50 px-4 py-3 sm:flex-row sm:items-center">
            <div className="space-y-0.5">
              <p className="tabular-telemetry text-xs font-semibold tracking-wider text-status-baseline uppercase">
                Empty Daily Heatmap — Zero Fabricated Activity
              </p>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Live platform API providers connect in Milestone 5. Calendar
                cells remain unsynced rather than inventing or interpolating
                daily activity from the November 30, 2026 historical totals.
              </p>
            </div>
            <span className="tabular-telemetry shrink-0 text-[11px] text-ink-muted">
              365 SLOTS READY
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 border border-hairline bg-subtle/40 px-4 py-2.5 text-xs text-ink-secondary">
            <span>
              Active days in window (
              {activeFilter === "all"
                ? "all platforms"
                : CLIENT_PLATFORM_METRIC_CONFIG[activeFilter].displayName}
              ):
            </span>
            <span className="tabular-telemetry font-semibold text-ink">
              {cellPresentations.activeCount} / {calendar.totalDays} days
            </span>
          </div>
        )}

        {/* Horizontally scrollable calendar container with sticky weekday rail */}
        <div
          role="region"
          className="relative w-full max-w-full overflow-x-auto pb-2"
          tabIndex={0}
          aria-label="Scrollable 365-day coding activity calendar region"
        >
          <div className="inline-block min-w-[740px] pr-2">
            {/* Month Header Row aligned over week columns */}
            <div className="mb-1.5 flex items-center">
              <div className="sticky left-0 z-10 w-10 shrink-0 bg-surface" />
              <div
                className="relative grid flex-1 gap-[3px]"
                style={{
                  gridTemplateColumns: `repeat(${calendar.weekCount}, minmax(11px, 1fr))`,
                }}
              >
                {Array.from({ length: calendar.weekCount }, (_, weekIdx) => {
                  const header = calendar.monthHeaders.find(
                    (m) => m.weekIndex === weekIdx
                  );
                  return (
                    <span
                      key={weekIdx}
                      className="tabular-telemetry block h-4 overflow-visible text-[10px] leading-none whitespace-nowrap text-ink-muted"
                    >
                      {header ? header.label : ""}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Weekday labels + delegated 53-week x 7-day lightweight CSS grid */}
            <div className="flex items-start">
              <div
                aria-hidden="true"
                className="sticky left-0 z-10 grid w-10 shrink-0 grid-rows-7 gap-[3px] bg-surface pr-2"
              >
                {WEEKDAY_ROW_LABELS.map((item) => (
                  <span
                    key={item.row}
                    className="tabular-telemetry flex h-[12px] items-center text-[10px] leading-none text-ink-muted"
                  >
                    {item.text}
                  </span>
                ))}
              </div>

              <div
                data-testid="coding-heatmap-grid"
                role="application"
                aria-roledescription="coding activity calendar"
                tabIndex={0}
                aria-label={gridAriaLabel}
                onKeyDown={handleGridKeyDown}
                onClick={handleGridClick}
                onMouseMove={handleGridMouseMove}
                className="grid flex-1 grid-flow-col grid-rows-7 gap-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                style={{
                  gridTemplateColumns: `repeat(${calendar.weekCount}, minmax(11px, 11px))`,
                }}
              >
                {calendar.slots.map((slot, idx) => {
                  const level = cellPresentations.levels[idx] ?? "unavailable";
                  const isSelected = slot.date === inspectedDate;
                  return (
                    <div
                      key={slot.date}
                      data-date={slot.date}
                      data-level={String(level)}
                      data-active={isSelected ? "true" : undefined}
                      className="hm-c"
                      style={
                        idx === 0 && startWeekday > 0
                          ? { gridRowStart: startWeekday + 1 }
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Legend + Keyboard Hint */}
        <div className="flex flex-col justify-between gap-3 border-t border-hairline pt-3.5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
              Legend
            </span>
            <ul className="flex flex-wrap items-center gap-3">
              {legendItems.map((item) => (
                <li
                  key={item.label}
                  className="inline-flex items-center gap-1.5"
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3 w-3 ${getLegendSwatchClasses(item.level)}`}
                  />
                  <span className="tabular-telemetry text-[11px] text-ink-secondary">
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="tabular-telemetry text-[11px] text-ink-muted">
            Keyboard: Tab to grid, Arrow keys to inspect dates
          </p>
        </div>

        <ActivityTooltip day={inspectedDay} filterMode={activeFilter} />

        {/* Screen-reader and provider status summary */}
        <div className="grid grid-cols-1 gap-3 border-t border-hairline pt-4 sm:grid-cols-3">
          {(["leetcode", "codeforces", "geeksforgeeks"] as const).map(
            (platformId) => {
              const state = providers[platformId];
              return (
                <div
                  key={platformId}
                  className="border border-hairline bg-canvas/55 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink">
                      {state.platformName}
                    </span>
                    <span className="tabular-telemetry text-[10px] text-ink-muted uppercase">
                      {state.status}
                    </span>
                  </div>
                  <p className="tabular-telemetry mt-1 text-[11px] text-ink-secondary">
                    Metric: {state.metricLabel}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                    {state.disclosure}
                  </p>
                </div>
              );
            }
          )}
        </div>
      </div>
    </div>
  );
}
