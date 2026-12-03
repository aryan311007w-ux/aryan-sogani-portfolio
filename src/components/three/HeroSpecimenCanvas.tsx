"use client";

import { Canvas } from "@react-three/fiber";
import { Component, type ReactNode } from "react";
import { useThemePolarity } from "@/components/providers/ThemeProvider";
import { ComputationalSpecimen } from "./ComputationalSpecimen";

interface WebGLErrorBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface HeroSpecimenCanvasProps {
  onFallbackRequested: (reason: "webgl-error" | "user-toggled") => void;
}

export function HeroSpecimenCanvas({
  onFallbackRequested,
}: HeroSpecimenCanvasProps) {
  const { polarity } = useThemePolarity();
  const darkTheme = polarity === "dark";

  return (
    <div
      data-testid="hero-specimen-3d"
      className="editorial-grid-bg relative flex h-[300px] w-full flex-col justify-between border border-hairline bg-surface p-5 sm:h-[360px] lg:h-[460px] lg:p-6"
    >
      {/* Registration Corner Crosshairs */}
      <span
        aria-hidden="true"
        className="tabular-telemetry absolute top-2 left-2.5 z-10 text-xs text-ink-muted"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="tabular-telemetry absolute top-2 right-2.5 z-10 text-xs text-ink-muted"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="tabular-telemetry absolute bottom-2 left-2.5 z-10 text-xs text-ink-muted"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="tabular-telemetry absolute right-2.5 bottom-2 z-10 text-xs text-ink-muted"
      >
        +
      </span>

      <div className="relative z-10 flex items-center justify-between border-b border-hairline pb-3">
        <span className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
          SPECIMEN 00 // COMPUTATIONAL SPECIMEN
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
        role="img"
        aria-label="Interactive procedural 3D Computational Specimen consisting of interlocking geometric rings and a vermilion signal core."
        className="relative my-auto h-[200px] w-full sm:h-[250px] lg:h-[340px]"
      >
        <WebGLErrorBoundary
          onError={() => onFallbackRequested("webgl-error")}
        >
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 0.25, 5.1], fov: 35 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
            onCreated={({ gl }) => {
              const handleContextLost = (event: Event) => {
                event.preventDefault();
                onFallbackRequested("webgl-error");
              };
              gl.domElement.addEventListener(
                "webglcontextlost",
                handleContextLost,
                false
              );
            }}
          >
            <ComputationalSpecimen darkTheme={darkTheme} />
          </Canvas>
        </WebGLErrorBoundary>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-hairline pt-3 tabular-telemetry text-[11px] text-ink-muted">
        <span>ECE // IIIT PUNE</span>
        <button
          type="button"
          onClick={() => onFallbackRequested("user-toggled")}
          className="underline decoration-hairline underline-offset-4 transition-colors hover:text-accent"
        >
          SVG Schematic
        </button>
      </div>
    </div>
  );
}

export default HeroSpecimenCanvas;
