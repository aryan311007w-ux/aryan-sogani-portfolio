import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HomePageContent } from "@/components/portfolio/HomePageContent";
import ProjectsPage from "@/app/projects/page";
import ProjectDetailPage from "@/app/projects/[slug]/page";
import ResumePage from "@/app/resume/page";
import { MastheadNav } from "@/components/layout/MastheadNav";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { buildProductionProblemSolvingData } from "@/lib/activity";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark");
  window.localStorage.clear();
});

function wrap(node: React.ReactNode) {
  return (
    <ThemeProvider>
      <MotionProvider>{node}</MotionProvider>
    </ThemeProvider>
  );
}

describe("MastheadNav & Theme polarity", () => {
  it("renders required navigation links, toggles mobile drawer, and switches polarity", () => {
    render(wrap(<MastheadNav fullName="Aryan Sogani" />));

    assert.ok(screen.getByText("Aryan Sogani"));
    assert.ok(screen.getByText("ARYAN SOGANI // PORTFOLIO"));
    assert.equal(screen.queryByText(/IIIT Pune \/\/ Folio/i), null);

    for (const label of [
      "Home",
      "Selected Work",
      "Journey",
      "Competitions",
      "About",
      "Résumé",
      "Contact",
    ]) {
      assert.ok(screen.getAllByRole("link", { name: label }).length >= 1);
    }

    const menuButton = screen.getByRole("button", {
      name: /Open navigation menu/i,
    });
    assert.equal(menuButton.getAttribute("aria-expanded"), "false");
    fireEvent.click(menuButton);
    assert.equal(menuButton.getAttribute("aria-expanded"), "true");
    assert.ok(
      screen.getByRole("navigation", { name: "Mobile navigation" })
    );

    fireEvent.keyDown(window, { key: "Escape" });
    assert.equal(menuButton.getAttribute("aria-expanded"), "false");

    const polarityButton = screen.getByRole("button", {
      name: /Switch theme polarity/i,
    });
    assert.equal(polarityButton.getAttribute("aria-pressed"), "false");
    fireEvent.click(polarityButton);
    assert.equal(polarityButton.getAttribute("aria-pressed"), "true");
    assert.equal(document.documentElement.classList.contains("dark"), true);
  });
});

describe("HomePage (/ route)", () => {
  it("renders identity, profile strip, SIH project, historical snapshots, and excludes drafts/pending", () => {
    const problemSolvingData = buildProductionProblemSolvingData(
      PORTFOLIO_DATASET.historicalBaselines,
      PORTFOLIO_DATASET.profile.socials
    );
    const { container } = render(
      wrap(
        <HomePageContent
          dataset={PORTFOLIO_DATASET}
          problemSolvingData={problemSolvingData}
        />
      )
    );

    const h1 = screen.getByRole("heading", { level: 1 });
    assert.match(
      h1.textContent ?? "",
      /Engineering ideas into\s+thoughtful digital products\./i
    );

    const text = container.textContent ?? "";
    assert.ok(text.includes("Aryan Sogani"));
    assert.ok(text.includes("IIIT Pune"));
    assert.ok(text.includes("B.Tech ECE"));
    assert.ok(text.includes("2025–2029"));
    assert.ok(text.includes("8.45/10"));
    assert.ok(text.includes("Societal Innovation Collaboration Portal"));
    assert.ok(text.includes("SIH Team Catalyst"));
    assert.ok(text.includes("Historical Snapshot · 30 Nov 2026"));
    assert.ok(text.includes("371+"));
    assert.ok(text.includes("PLATFORM-REPORTED SOLVES"));
    assert.ok(text.includes("Daily activity unavailable for this view."));
    assert.ok(text.includes("GitHub Repositories"));
    assert.ok(text.includes("Open Interactive Journey Map"));
    assert.ok(text.includes("168+"));
    assert.ok(text.includes("1277"));
    assert.ok(text.includes("100+"));
    assert.ok(text.includes("103+"));
    assert.ok(text.includes("CORTEX 2026"));
    assert.ok(text.includes("Smart India Hackathon"));
    assert.ok(text.includes("Toggle Wars"));
    assert.ok(text.includes("AGNTID Agent Security Challenge"));

    // Verify excluded drafts/pending/legacy identifiers never render.
    const lowered = text.toLowerCase();
    assert.equal(lowered.includes("the unwritten atlas"), false);
    assert.equal(lowered.includes("hax baby"), false);
    assert.equal(lowered.includes("codequezt"), false);
    assert.equal(lowered.includes("unsaidtalks"), false);
    assert.equal(lowered.includes(["crypto", "guard"].join("")), false);
    assert.equal(lowered.includes("typescript"), false);

    // Check mailto and résumé download links.
    assert.ok(
      screen.getByRole("link", { name: /Email aryaniiitpune@gmail\.com/i })
    );
    const resumeLinks = screen.getAllByRole("link", {
      name: /Download Résumé/i,
    });
    assert.ok(resumeLinks.length >= 1);
    for (const link of resumeLinks) {
      assert.equal(
        link.getAttribute("href"),
        "/files/aryan-sogani-resume.pdf"
      );
    }

    // Verify external links use target=_blank and safe rel attributes.
    const githubLink = screen.getAllByRole("link", { name: /GitHub/i })[0];
    assert.equal(githubLink?.getAttribute("target"), "_blank");
    assert.match(githubLink?.getAttribute("rel") ?? "", /noopener/);
    assert.match(githubLink?.getAttribute("rel") ?? "", /noreferrer/);
  });
});

describe("Projects & Project Detail routes", () => {
  it("renders public SIH project on /projects and hides The Unwritten Atlas", () => {
    const { container } = render(wrap(<ProjectsPage />));
    const text = container.textContent ?? "";

    assert.ok(text.includes("Societal Innovation Collaboration Portal"));
    assert.ok(text.includes("SIH Team Catalyst"));
    assert.equal(text.toLowerCase().includes("unwritten atlas"), false);
  });

  it("renders full case study for SIH Team Catalyst and triggers notFound for draft slug", async () => {
    const element = await ProjectDetailPage({
      params: Promise.resolve({
        slug: "societal-innovation-collaboration-portal",
      }),
    });
    const { container } = render(wrap(element));
    const text = container.textContent ?? "";

    assert.ok(text.includes("Societal Innovation Collaboration Portal"));
    assert.ok(text.includes("SIH Team Catalyst"));
    assert.ok(text.includes("Engineered REST APIs."));
    assert.ok(text.includes("Implemented JWT authentication."));
    assert.ok(text.includes("Internal Round Shortlisted"));

    await assert.rejects(
      async () => {
        await ProjectDetailPage({
          params: Promise.resolve({
            slug: "the-unwritten-atlas-the-cursed-sea",
          }),
        });
      },
      (err: unknown) =>
        err instanceof Error &&
        (err.message.includes("NEXT_HTTP_ERROR_FALLBACK") ||
          err.message.includes("NEXT_NOT_FOUND"))
    );
  });
});

describe("ResumePage (/resume route)", () => {
  it("renders official PDF viewer, download link, and structured dossier", () => {
    const { container } = render(wrap(<ResumePage />));

    const downloadLinks = screen.getAllByRole("link", {
      name: /Download Résumé|Direct Download Fallback/i,
    });
    assert.ok(downloadLinks.length >= 2);
    for (const link of downloadLinks) {
      assert.equal(
        link.getAttribute("href"),
        "/files/aryan-sogani-resume.pdf"
      );
    }

    const pdfObject = container.querySelector('object[type="application/pdf"]');
    assert.ok(pdfObject);
    assert.equal(
      pdfObject.getAttribute("data"),
      "/files/aryan-sogani-resume.pdf"
    );
  });
});
