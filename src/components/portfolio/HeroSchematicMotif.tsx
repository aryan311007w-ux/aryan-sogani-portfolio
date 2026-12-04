"use client";

import { useState } from "react";

interface HeroSchematicMotifProps {
  statusLabel?: string;
}

export function HeroSchematicMotif({
  statusLabel = "ARCHITECTURAL SVG SCHEMATIC",
}: HeroSchematicMotifProps = {}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 8, y: ny * 8 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className="editorial-grid-bg relative flex h-[300px] w-full flex-col justify-between border border-hairline bg-surface p-5 sm:h-[360px] lg:h-[460px] lg:p-6"
      role="img"
      aria-label="Architectural engineering schematic connecting full-stack systems, competitive programming, and IIIT Pune academic focus."
    >
      {/* Registration Corner Crosshairs */}
      <span
        aria-hidden="true"
        className="tabular-telemetry absolute top-2 left-2.5 text-xs text-ink-muted"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="tabular-telemetry absolute top-2 right-2.5 text-xs text-ink-muted"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="tabular-telemetry absolute bottom-2 left-2.5 text-xs text-ink-muted"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="tabular-telemetry absolute right-2.5 bottom-2 text-xs text-ink-muted"
      >
        +
      </span>

      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <span className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
          SPECIMEN 00 // SYSTEMS SCHEMATIC
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-telemetry text-[11px] text-accent uppercase">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 bg-accent-signal"
          />
          PUNE · 25–29
        </span>
      </div>

      <div
        style={{ transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0)` }}
        className="relative my-auto flex items-center justify-center py-2 transition-transform duration-200 ease-out motion-reduce:transform-none"
      >
        <svg
          viewBox="0 0 420 260"
          className="h-auto max-h-[195px] w-full sm:max-h-[240px] lg:max-h-[300px]"
          aria-hidden="true"
        >
          {/* Outer Drafting Frame */}
          <rect
            x="18"
            y="16"
            width="384"
            height="228"
            fill="none"
            stroke="var(--border-hairline)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Orthogonal Axis Lines */}
          <line
            x1="210"
            y1="16"
            x2="210"
            y2="244"
            stroke="var(--border-hairline)"
            strokeWidth="1"
          />
          <line
            x1="18"
            y1="130"
            x2="402"
            y2="130"
            stroke="var(--border-hairline)"
            strokeWidth="1"
          />

          {/* Concentric Architectural Circles */}
          <circle
            cx="210"
            cy="130"
            r="88"
            fill="none"
            stroke="var(--border-hairline)"
            strokeWidth="1"
          />
          <circle
            cx="210"
            cy="130"
            r="52"
            fill="none"
            stroke="var(--ink-primary)"
            strokeOpacity="0.25"
            strokeWidth="1"
          />

          {/* Isometric Wireframe Diamond */}
          <polygon
            points="210,48 310,130 210,212 110,130"
            fill="var(--bg-subtle)"
            fillOpacity="0.55"
            stroke="var(--ink-primary)"
            strokeWidth="1.25"
          />

          {/* Signal Vermilion Connection Vector */}
          <polyline
            points="78,72 210,130 342,72"
            fill="none"
            stroke="var(--accent-signal)"
            strokeWidth="1.5"
          />
          <polyline
            points="78,188 210,130 342,188"
            fill="none"
            stroke="var(--ink-primary)"
            strokeOpacity="0.45"
            strokeWidth="1"
          />

          {/* Peripheral Nodes */}
          <rect
            x="40"
            y="56"
            width="76"
            height="32"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1"
          />
          <text
            x="78"
            y="75"
            textAnchor="middle"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fill="var(--ink-primary)"
          >
            FULL-STACK
          </text>

          <rect
            x="304"
            y="56"
            width="76"
            height="32"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1"
          />
          <text
            x="342"
            y="75"
            textAnchor="middle"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fill="var(--ink-primary)"
          >
            ALGORITHMS
          </text>

          <rect
            x="40"
            y="172"
            width="76"
            height="32"
            fill="var(--bg-surface)"
            stroke="var(--border-hairline)"
            strokeWidth="1"
          />
          <text
            x="78"
            y="191"
            textAnchor="middle"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fill="var(--ink-secondary)"
          >
            REST · JWT
          </text>

          <rect
            x="304"
            y="172"
            width="76"
            height="32"
            fill="var(--bg-surface)"
            stroke="var(--border-hairline)"
            strokeWidth="1"
          />
          <text
            x="342"
            y="191"
            textAnchor="middle"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fill="var(--ink-secondary)"
          >
            HACKATHONS
          </text>

          {/* Focal Center Marker */}
          <circle
            cx="210"
            cy="130"
            r="8"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
          <circle cx="210" cy="130" r="3.5" fill="var(--accent-signal)" />
        </svg>
      </div>

      <div className="flex items-center justify-between border-t border-hairline pt-3 tabular-telemetry text-[11px] text-ink-muted">
        <span>ECE // IIIT PUNE</span>
        <span>{statusLabel}</span>
      </div>
    </div>
  );
}
