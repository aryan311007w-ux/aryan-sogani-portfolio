"use client";

import type { KeyboardEvent } from "react";
import {
  HEATMAP_FILTER_OPTIONS,
  type HeatmapFilterMode,
} from "@/lib/activity/presentation";
import { PlatformBrandLogo } from "./PlatformBrandLogo";

interface PlatformActivityFiltersProps {
  activeFilter: HeatmapFilterMode;
  onChange: (nextFilter: HeatmapFilterMode) => void;
}

const FILTER_ACCENT_HEX: Record<HeatmapFilterMode, string> = {
  all: "var(--accent-primary)",
  leetcode: "#FFA116",
  codeforces: "#1F8ACB",
  geeksforgeeks: "#2F8D46",
};

export function PlatformActivityFilters({
  activeFilter,
  onChange,
}: PlatformActivityFiltersProps) {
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
    <div
      role="tablist"
      aria-label="Coding activity platform filter"
      className="flex flex-wrap items-center gap-1.5"
    >
      {HEATMAP_FILTER_OPTIONS.map((option, index) => {
        const selected = option.id === activeFilter;
        const accentHex = FILTER_ACCENT_HEX[option.id];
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
            style={
              selected
                ? {
                    borderBottomWidth: "2px",
                    borderBottomColor: accentHex,
                  }
                : undefined
            }
            className={`inline-flex min-h-[38px] items-center gap-1.5 border px-2.5 py-1.5 tabular-telemetry text-xs whitespace-nowrap transition-colors ${
              selected
                ? "border-hairline-strong bg-subtle font-semibold text-ink"
                : "border-hairline bg-surface font-medium text-ink-secondary hover:border-hairline-strong hover:text-ink"
            }`}
          >
            {option.id !== "all" ? (
              <PlatformBrandLogo platform={option.id} size={14} decorative />
            ) : null}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
