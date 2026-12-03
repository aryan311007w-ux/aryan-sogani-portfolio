"use client";

import { HeroSchematicMotif } from "@/components/portfolio/HeroSchematicMotif";

export type SpecimenFallbackReason =
  | "hydrating"
  | "reduced-motion"
  | "mobile"
  | "no-webgl"
  | "webgl-error"
  | "user-toggled";

interface SpecimenFallbackProps {
  reason?: SpecimenFallbackReason;
  onEnable3D?: () => void;
}

const REASON_LABELS: Record<SpecimenFallbackReason, string> = {
  hydrating: "ARCHITECTURAL SVG SCHEMATIC",
  "reduced-motion": "REDUCED MOTION · SVG SCHEMATIC",
  mobile: "ARCHITECTURAL SVG SCHEMATIC",
  "no-webgl": "WEBGL UNAVAILABLE · SVG SCHEMATIC",
  "webgl-error": "FALLBACK RENDER · SVG SCHEMATIC",
  "user-toggled": "ARCHITECTURAL SVG SCHEMATIC",
};

export function SpecimenFallback({
  reason = "hydrating",
  onEnable3D,
}: SpecimenFallbackProps) {
  return (
    <div
      data-testid="hero-specimen-fallback"
      data-fallback-reason={reason}
      className="relative"
    >
      <HeroSchematicMotif statusLabel={REASON_LABELS[reason]} />
      {reason === "user-toggled" && onEnable3D ? (
        <button
          type="button"
          onClick={onEnable3D}
          className="absolute right-4 bottom-12 z-20 border border-hairline-strong bg-canvas/95 px-2.5 py-1 tabular-telemetry text-[10px] font-medium tracking-wider text-ink uppercase transition-colors hover:bg-subtle"
        >
          View 3D Specimen
        </button>
      ) : null}
    </div>
  );
}
