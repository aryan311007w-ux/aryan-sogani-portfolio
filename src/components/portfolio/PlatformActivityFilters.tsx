"use client";

import type { KeyboardEvent } from "react";
import {
  HEATMAP_FILTER_OPTIONS,
  type HeatmapFilterMode,
} from "@/lib/activity/presentation";

interface PlatformActivityFiltersProps {
  activeFilter: HeatmapFilterMode;
  onChange: (nextFilter: HeatmapFilterMode) => void;
}

export function PlatformActivityFilters({
  activeFilter,
  onChange,
}: PlatformActivityFiltersProps) {
  const activeOption =
    HEATMAP_FILTER_OPTIONS.find((opt) => opt.id === activeFilter) ??
    HEATMAP_FILTER_OPTIONS[0]!;

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % HEATMAP_FILTER_OPTIONS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex =
        (index - 1 + HEATMAP_FILTER_OPTIONS.length) %
        HEATMAP_FILTER_OPTIONS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = HEATMAP_FILTER_OPTIONS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = HEATMAP_FILTER_OPTIONS[nextIndex];
      if (target) {
        onChange(target.id);
        const button = document.getElementById(
          `heatmap-filter-tab-${target.id}`
        );
        button?.focus();
      }
    }
  };

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Coding activity platform filter"
        className="flex flex-wrap items-center gap-2"
      >
        {HEATMAP_FILTER_OPTIONS.map((option, index) => {
          const selected = option.id === activeFilter;
          return (
            <button
              key={option.id}
              id={`heatmap-filter-tab-${option.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="coding-heatmap-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(option.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`min-h-[40px] border px-3.5 py-2 tabular-telemetry text-xs font-medium transition-colors ${
                selected
                  ? "border-hairline-strong bg-ink text-canvas"
                  : "border-hairline bg-surface text-ink-secondary hover:border-hairline-strong hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-ink-secondary">
        <span className="tabular-telemetry font-medium text-ink">
          ACTIVE VIEW:
        </span>{" "}
        {activeOption.metricDescription}
      </p>
    </div>
  );
}
