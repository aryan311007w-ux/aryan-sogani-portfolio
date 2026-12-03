"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  SpecimenFallback,
  type SpecimenFallbackReason,
} from "./SpecimenFallback";

const HeroSpecimenCanvas = dynamic(() => import("./HeroSpecimenCanvas"), {
  ssr: false,
  loading: () => <SpecimenFallback reason="hydrating" />,
});

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function HeroSpecimenLoader() {
  // Identical initial state during SSR and initial client pass -> zero hydration mismatch.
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

    const evaluateCapability = () => {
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
      if (!detectWebGLSupport()) {
        setFallbackReason("no-webgl");
        return;
      }
      setFallbackReason(null);
    };

    evaluateCapability();

    mediaReducedMotion?.addEventListener?.("change", evaluateCapability);
    mediaMobile?.addEventListener?.("change", evaluateCapability);

    return () => {
      mediaReducedMotion?.removeEventListener?.("change", evaluateCapability);
      mediaMobile?.removeEventListener?.("change", evaluateCapability);
    };
  }, [userForcedSvg]);

  if (userForcedSvg) {
    return (
      <SpecimenFallback
        reason="user-toggled"
        onEnable3D={() => {
          setUserForcedSvg(false);
        }}
      />
    );
  }

  if (fallbackReason !== null) {
    return <SpecimenFallback reason={fallbackReason} />;
  }

  return (
    <HeroSpecimenCanvas
      onFallbackRequested={(reason) => {
        if (reason === "user-toggled") {
          setUserForcedSvg(true);
        } else {
          setFallbackReason(reason);
        }
      }}
    />
  );
}
