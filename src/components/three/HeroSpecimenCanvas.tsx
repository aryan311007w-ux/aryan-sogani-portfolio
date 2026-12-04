"use client";

import { Canvas } from "@react-three/fiber";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { useThemePolarity } from "@/components/providers/ThemeProvider";
import { ComputationalSpecimen } from "./ComputationalSpecimen";

interface WebGLErrorBoundaryProps {
  children: ReactNode;
  onError: (error: Error) => void;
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

  componentDidCatch(error: Error): void {
    this.props.onError(error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface HeroSpecimenCanvasProps {
  onFallbackRequested: (reason: "no-webgl" | "webgl-error" | "user-toggled") => void;
}

export function HeroSpecimenCanvas({
  onFallbackRequested,
}: HeroSpecimenCanvasProps) {
  const { polarity } = useThemePolarity();
  const darkTheme = polarity === "dark";
  const hostRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    const el = hostRef.current;
    let observer: IntersectionObserver | null = null;

    if (el && typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setIsVisible(entry.isIntersecting);
          }
        },
        { threshold: 0.02 }
      );
      observer.observe(el);
    }

    const handleVisibility = () => {
      setIsTabActive(document.visibilityState === "visible");
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const renderActive = isVisible && isTabActive;

  return (
    <div
      ref={hostRef}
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
          onError={(error) =>
            onFallbackRequested(
              error.message === "WebGL unavailable" ? "no-webgl" : "webgl-error"
            )
          }
        >
          <Canvas
            frameloop={renderActive ? "always" : "never"}
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.25, 5.1], fov: 35 }}
            gl={(defaults) => {
              const canvas = defaults.canvas as HTMLCanvasElement;
              const attrs: WebGLContextAttributes = {
                antialias: true,
                alpha: true,
                powerPreference: "default",
                failIfMajorPerformanceCaveat: false,
              };
              const context = (canvas.getContext("webgl2", attrs) ||
                canvas.getContext("webgl", attrs) ||
                canvas.getContext("experimental-webgl")) as
                | WebGL2RenderingContext
                | WebGLRenderingContext
                | null;
              if (!context) {
                throw new Error("WebGL unavailable");
              }
              const renderer = new THREE.WebGLRenderer({
                canvas,
                context,
                antialias: true,
                alpha: true,
                powerPreference: "default",
              });
              if (process.env.NODE_ENV === "production") {
                renderer.debug.checkShaderErrors = false;
              }
              return renderer;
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
