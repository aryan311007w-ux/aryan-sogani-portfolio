import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DesignSystemPreview } from "@/components/foundation/DesignSystemPreview";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { VERIFIED_PROFILES } from "@/content/verified-profiles";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
  window.localStorage.clear();
});

describe("DesignSystemPreview (Milestone 1 Foundation)", () => {
  it("renders Swiss Monograph landmarks, verified links, and polarity toggle", () => {
    render(
      <ThemeProvider>
        <MotionProvider>
          <DesignSystemPreview verifiedLinks={VERIFIED_PROFILES.links} />
        </MotionProvider>
      </ThemeProvider>
    );

    const heading = screen.getByRole("heading", { level: 1 });
    assert.match(heading.textContent ?? "", /Architectural precision/i);

    const gfgLink = screen.getByRole("link", {
      name: "https://www.geeksforgeeks.org/profile/aryan31d2xk",
    });
    assert.ok(gfgLink);

    const toggle = screen.getByRole("button", { name: /Polarity:/i });
    assert.equal(toggle.getAttribute("aria-pressed"), "false");

    fireEvent.click(toggle);
    assert.equal(toggle.getAttribute("aria-pressed"), "true");
    assert.equal(document.documentElement.classList.contains("dark"), true);
  });
});
