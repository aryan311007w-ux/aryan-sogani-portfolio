import type { ReactNode } from "react";

interface MetaLabelProps {
  children: ReactNode;
  tone?: "default" | "accent" | "baseline" | "live" | "manual" | "cached";
  bordered?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<MetaLabelProps["tone"]>, string> = {
  default: "text-ink-muted border-hairline bg-subtle/60",
  accent: "text-accent border-accent/40 bg-accent-soft/60",
  baseline: "text-status-baseline border-status-baseline/45 bg-surface",
  live: "text-status-live border-status-live/45 bg-surface",
  manual: "text-status-manual border-status-manual/45 bg-surface",
  cached: "text-status-cached border-status-cached/45 bg-surface",
};

export function MetaLabel({
  children,
  tone = "default",
  bordered = false,
  className = "",
}: MetaLabelProps) {
  if (!bordered) {
    const textTone =
      tone === "accent"
        ? "text-accent"
        : tone === "baseline"
          ? "text-status-baseline"
          : tone === "manual"
            ? "text-status-manual"
            : tone === "live"
              ? "text-status-live"
              : tone === "cached"
                ? "text-status-cached"
                : "text-ink-muted";

    return (
      <span
        className={`tabular-telemetry inline-block text-xs tracking-widest uppercase ${textTone} ${className}`}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={`tabular-telemetry inline-flex items-center border px-2.5 py-1 text-[11px] font-medium tracking-wider uppercase ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
