"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  SpecimenFallback,
  type SpecimenFallbackReason,
} from "./SpecimenFallback";

const HeroSpecimenCanvas = dynamic(() => import("./HeroSpecimenCanvas"), {
  ssr: false,
  loading: () => <SpecimenFallback reason="hydrating" />,
});

function hasGlobalWebGLInterface(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return (
    "WebGL2RenderingContext" in window || "WebGLRenderingContext" in window
  );
}

export function HeroSpecimenLoader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackReason, setFallbackReason] =
    useState<SpecimenFallbackReason | null>("hydrating");
  const [userForcedSvg, setUserForcedSvg] = useState(false);

  useEffect(() => {
    if (userForcedSvg) {
      return;
    }

    const mediaReducedMotion =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    const mediaMobile =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(max-width: 767px)")
        : null;

    let cancelled = false;
    let idleHandle: number | null = null;
    let timerHandle: ReturnType<typeof setTimeout> | null = null;
    let observer: IntersectionObserver | null = null;
    let loadHandler: (() => void) | null = null;

    const cleanupPending = () => {
      if (
        idleHandle !== null &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleHandle);
        idleHandle = null;
      }
      if (timerHandle !== null) {
        clearTimeout(timerHandle);
        timerHandle = null;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (loadHandler) {
        window.removeEventListener("load", loadHandler);
        loadHandler = null;
      }
    };

    const scheduleIdleMount = () => {
      const triggerMount = () => {
        if (typeof window.requestIdleCallback === "function") {
          idleHandle = window.requestIdleCallback(
            () => {
              if (!cancelled) setFallbackReason(null);
            },
            { timeout: 1200 }
          );
        } else {
          timerHandle = setTimeout(() => {
            if (!cancelled) setFallbackReason(null);
          }, 250);
        }
      };

      if (document.readyState === "complete") {
        triggerMount();
      } else {
        loadHandler = () => {
          triggerMount();
        };
        window.addEventListener("load", loadHandler, { once: true });
      }
    };

    const evaluateCapability = () => {
      cleanupPending();
      if (mediaReducedMotion?.matches) {
        setFallbackReason("reduced-motion");
        return;
      }
      if (mediaMobile?.matches) {
        setFallbackReason("mobile");
        return;
      }
      const cpuCores = navigator.hardwareConcurrency;
      if (typeof cpuCores === "number" && cpuCores > 0 && cpuCores <= 2) {
        setFallbackReason("mobile");
        return;
      }
      if (!hasGlobalWebGLInterface()) {
        setFallbackReason("no-webgl");
        return;
      }

      // Defer WebGL initialization until hero is within viewport & browser reaches idle.
      const el = containerRef.current;
      if (el && typeof IntersectionObserver === "function") {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              observer?.disconnect();
              observer = null;
              scheduleIdleMount();
            }
          },
          { threshold: 0.05 }
        );
        observer.observe(el);
      } else {
        scheduleIdleMount();
      }
    };

    evaluateCapability();

    mediaReducedMotion?.addEventListener?.("change", evaluateCapability);
    mediaMobile?.addEventListener?.("change", evaluateCapability);

    return () => {
      cancelled = true;
      cleanupPending();
      mediaReducedMotion?.removeEventListener?.("change", evaluateCapability);
      mediaMobile?.removeEventListener?.("change", evaluateCapability);
    };
  }, [userForcedSvg]);

  if (userForcedSvg) {
    return (
      <div ref={containerRef}>
        <SpecimenFallback
          reason="user-toggled"
          onEnable3D={() => {
            setUserForcedSvg(false);
          }}
        />
      </div>
    );
  }

  if (fallbackReason !== null) {
    return (
      <div ref={containerRef}>
        <SpecimenFallback reason={fallbackReason} />
      </div>
    );
  }

  return (
    <div ref={containerRef}>
      <HeroSpecimenCanvas
        onFallbackRequested={(reason) => {
          if (reason === "user-toggled") {
            setUserForcedSvg(true);
          } else {
            setFallbackReason(reason);
          }
        }}
      />
    </div>
  );
}
