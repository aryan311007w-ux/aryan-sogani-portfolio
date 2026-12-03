import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { HeroSpecimenLoader } from "@/components/three/HeroSpecimenLoader";
import { SpecimenFallback } from "@/components/three/SpecimenFallback";

const originalMatchMedia = window.matchMedia;
const originalGetContext = window.HTMLCanvasElement.prototype.getContext;

afterEach(() => {
  cleanup();
  window.matchMedia = originalMatchMedia;
  window.HTMLCanvasElement.prototype.getContext = originalGetContext;
});

function wrap(node: React.ReactNode) {
  return (
    <ThemeProvider>
      <MotionProvider>{node}</MotionProvider>
    </ThemeProvider>
  );
}

describe("Milestone 5 — Computational Specimen 3D Hero & Fallbacks", () => {
  it("renders deterministic SVG fallback during SSR with zero hydration mismatch risk", () => {
    const html = renderToString(wrap(<HeroSpecimenLoader />));
    assert.ok(html.includes('data-testid="hero-specimen-fallback"'));
    assert.ok(html.includes('data-fallback-reason="hydrating"'));
    assert.ok(html.includes("SPECIMEN 00 // SYSTEMS SCHEMATIC"));
  });

  it("activates reduced-motion SVG fallback when prefers-reduced-motion: reduce matches", async () => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;

    render(wrap(<HeroSpecimenLoader />));
    await new Promise((r) => setTimeout(r, 20));

    const fallback = screen.getByTestId("hero-specimen-fallback");
    assert.equal(fallback.getAttribute("data-fallback-reason"), "reduced-motion");
    assert.ok(fallback.textContent?.includes("REDUCED MOTION"));
  });

  it("activates non-WebGL SVG fallback cleanly when canvas WebGL context returns null", async () => {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;

    window.HTMLCanvasElement.prototype.getContext = (() =>
      null) as unknown as typeof window.HTMLCanvasElement.prototype.getContext;

    render(wrap(<HeroSpecimenLoader />));
    await new Promise((r) => setTimeout(r, 20));

    const fallback = screen.getByTestId("hero-specimen-fallback");
    assert.equal(fallback.getAttribute("data-fallback-reason"), "no-webgl");
    assert.ok(fallback.textContent?.includes("WEBGL UNAVAILABLE"));
  });

  it("renders SpecimenFallback webgl-error state without throwing or blanking the slot", () => {
    render(wrap(<SpecimenFallback reason="webgl-error" />));
    const fallback = screen.getByTestId("hero-specimen-fallback");
    assert.equal(fallback.getAttribute("data-fallback-reason"), "webgl-error");
    assert.ok(fallback.textContent?.includes("ECE // IIIT PUNE"));
  });
});
