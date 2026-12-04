import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { JourneyGraph } from "@/components/journey/JourneyGraph";
import { ProblemSolvingShowcase } from "@/components/portfolio/ProblemSolvingShowcase";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { HISTORICAL_STATS } from "@/content/historical-stats";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { VERIFIED_PROFILES } from "@/content/verified-profiles";
import {
  buildHistoricalProviderSnapshots,
  resolveDynamicShowcaseData,
} from "@/lib/activity";
import { buildPublicJourneyGraph } from "@/lib/journey/buildGraph";
import { computeJourneySchematicLayout } from "@/lib/journey/layoutGraph";

afterEach(() => {
  cleanup();
});

function wrap(node: React.ReactNode) {
  return (
    <ThemeProvider>
      <MotionProvider>{node}</MotionProvider>
    </ThemeProvider>
  );
}

describe("ProblemSolvingShowcase & CodingActivityHeatmap UI", () => {
  it("renders historical fallback showcase when no live data exists, with November 30, 2026 disclosure and keyboard heatmap inspection", () => {
    const { container } = render(
      wrap(
        <ProblemSolvingShowcase
          baselines={HISTORICAL_STATS}
          socials={VERIFIED_PROFILES.links}
        />
      )
    );

    const text = container.textContent ?? "";
    assert.ok(text.includes("371+"));
    assert.ok(text.includes("PLATFORM-REPORTED SOLVES"));
    assert.ok(text.includes("Problems solved across three platforms."));
    assert.ok(
      text.includes(
        "Total combines platform-reported solves; the same problem may exist on more than one platform."
      )
    );
    assert.ok(text.includes("30 Nov 2026"));
    assert.ok(text.includes("168+"));
    assert.ok(text.includes("100+"));
    assert.ok(text.includes("103+"));
    assert.ok(text.includes("1277"));
    assert.ok(text.includes("Coding Activity"));
    assert.ok(text.includes("Daily activity unavailable for this view."));
    assert.equal(text.toLowerCase().includes("371 unique"), false);
    assert.equal(text.includes("Counting Rule"), false);
    assert.equal(text.includes("History Scope"), false);
    assert.equal(text.includes("Cache / Sync"), false);

    assert.ok(screen.getByRole("img", { name: "LeetCode logo" }));
    assert.ok(screen.getByRole("img", { name: "Codeforces logo" }));
    assert.ok(screen.getByRole("img", { name: "GeeksforGeeks logo" }));
    assert.ok(screen.getByRole("img", { name: "GitHub logo" }));

    const allTab = screen.getByRole("tab", { name: "All Platforms" });
    const lcTab = screen.getByRole("tab", { name: "LeetCode" });
    const cfTab = screen.getByRole("tab", { name: "Codeforces" });
    const gfgTab = screen.getByRole("tab", { name: "GeeksforGeeks" });

    assert.equal(allTab.getAttribute("aria-selected"), "true");
    assert.equal(lcTab.getAttribute("aria-selected"), "false");

    const heatmapGrid = container.querySelector(
      '[data-testid="coding-heatmap-grid"]'
    ) as HTMLElement | null;
    const activeCell = container.querySelector(
      '[data-date="2026-11-30"]'
    ) as HTMLElement | null;
    assert.ok(heatmapGrid);
    assert.ok(activeCell);
    fireEvent.keyDown(heatmapGrid, { key: "ArrowUp" });
    const tooltipStatus = screen.getByRole("status");
    assert.ok((tooltipStatus.textContent ?? "").includes("2026-11-29"));

    fireEvent.click(lcTab);
    assert.equal(lcTab.getAttribute("aria-selected"), "true");
    assert.equal(allTab.getAttribute("aria-selected"), "false");
    fireEvent.click(cfTab);
    assert.equal(cfTab.getAttribute("aria-selected"), "true");
    fireEvent.click(gfgTab);
    assert.equal(gfgTab.getAttribute("aria-selected"), "true");
  });

  it("dynamically replaces 371+ when FRESH normalized provider totals and daily counts are injected", () => {
    const baseRecords = buildHistoricalProviderSnapshots(
      HISTORICAL_STATS,
      VERIFIED_PROFILES.links
    );

    const freshData = resolveDynamicShowcaseData({
      platformStats: baseRecords.map((rec) => {
        const count =
          rec.platform === "leetcode"
            ? 240
            : rec.platform === "codeforces"
              ? 150
              : 135;
        return {
          ...rec,
          dataState: "fresh",
          solvedCount: count,
          solvedDisplayValue: String(count),
          qualifier: "exact",
          updatedAt: "2026-12-04T10:15:00+05:30",
          snapshotDate: "2026-12-04",
          cacheStatus: "hit",
          secondaryMetric:
            rec.platform === "codeforces"
              ? { label: "Rating", displayValue: "1410", numericValue: 1410 }
              : undefined,
          statsExtra:
            rec.platform === "codeforces"
              ? { rating: 1410, rank: "specialist", contestsAttended: 8 }
              : undefined,
          difficultyBreakdown:
            rec.platform === "leetcode"
              ? { easy: 110, medium: 105, hard: 25 }
              : rec.platform === "geeksforgeeks"
                ? { basic: 20, easy: 65, medium: 40, hard: 10 }
                : undefined,
        };
      }),
      dailyActivityDays: [
        {
          date: "2026-12-04",
          platform: "leetcode",
          value: 4,
          metricKind: "leetcode-submissions",
          source: "live",
          fetchedAt: "2026-12-04T10:15:00+05:30",
          available: true,
        },
        {
          date: "2026-12-04",
          platform: "codeforces",
          value: 2,
          metricKind: "codeforces-submissions",
          source: "live",
          fetchedAt: "2026-12-04T10:15:00+05:30",
          available: true,
        },
        {
          date: "2026-12-04",
          platform: "geeksforgeeks",
          value: 1,
          metricKind: "gfg-solved-timestamps",
          source: "live",
          fetchedAt: "2026-12-04T10:15:00+05:30",
          available: true,
        },
      ],
      dailyAvailabilityByPlatform: {
        leetcode: true,
        codeforces: true,
        geeksforgeeks: true,
      },
      endDateKey: "2026-12-04",
    });

    const { container } = render(
      wrap(
        <ProblemSolvingShowcase
          baselines={HISTORICAL_STATS}
          socials={VERIFIED_PROFILES.links}
          initialData={freshData}
        />
      )
    );

    const text = container.textContent ?? "";
    assert.equal(screen.getByTestId("aggregate-solves-value").textContent, "525");
    assert.equal(text.includes("371+"), false);
    assert.equal(text.includes("168+"), false);
    assert.ok(text.includes("Updated 4 Dec 2026"));
    assert.ok(text.includes("240"));
    assert.ok(text.includes("150"));
    assert.ok(text.includes("135"));
    assert.ok(text.includes("1410"));
    assert.ok(text.includes("Specialist"));
    assert.ok(text.includes("Basic"));
    assert.ok(text.includes("Medium"));

    const tooltip = screen.getByRole("status");
    assert.match(tooltip.textContent ?? "", /3 \/ 3 active/);
    assert.match(tooltip.textContent ?? "", /4 submissions/);
    assert.match(tooltip.textContent ?? "", /2 submissions/);
    assert.match(tooltip.textContent ?? "", /1 solved/);
  });

  it("renders PARTIAL and UNAVAILABLE states clearly without fabricating missing counts as 0", () => {
    const baseRecords = buildHistoricalProviderSnapshots(
      HISTORICAL_STATS,
      VERIFIED_PROFILES.links
    );

    const partialData = resolveDynamicShowcaseData({
      platformStats: baseRecords.map((rec) => {
        if (rec.platform === "geeksforgeeks") {
          return {
            ...rec,
            dataState: "unavailable",
            solvedCount: null,
            solvedDisplayValue: "Unavailable",
            qualifier: "unavailable",
            updatedAt: null,
            snapshotDate: null,
            cacheStatus: "miss",
            errorMessage: "GFG endpoint disabled",
          };
        }
        const count = rec.platform === "leetcode" ? 210 : 120;
        return {
          ...rec,
          dataState: "fresh",
          solvedCount: count,
          solvedDisplayValue: String(count),
          qualifier: "exact",
          updatedAt: "2026-12-04T09:00:00Z",
          snapshotDate: "2026-12-04",
          cacheStatus: "hit",
        };
      }),
      endDateKey: "2026-12-04",
    });

    const { container } = render(
      wrap(
        <ProblemSolvingShowcase
          baselines={HISTORICAL_STATS}
          socials={VERIFIED_PROFILES.links}
          initialData={partialData}
        />
      )
    );

    const text = container.textContent ?? "";
    assert.equal(screen.getByTestId("aggregate-solves-value").textContent, "330+");
    assert.ok(text.includes("Partial · 2 of 3 Synced"));
    assert.ok(text.includes("Unavailable excluded (not counted as zero): GeeksforGeeks"));
    assert.ok(text.includes("Unavailable"));
  });
});

describe("JourneyGraph, Layout & Mobile Accessible Explorer", () => {
  it("Test 14, 16 & 17: selects nodes via keyboard/click, switches to mobile-accessible list, and exposes zero draft nodes", () => {
    const graph = buildPublicJourneyGraph(PORTFOLIO_DATASET);
    const layout = computeJourneySchematicLayout(graph);
    assert.equal(layout.nodes.length, graph.nodes.length);

    const { container } = render(wrap(<JourneyGraph graph={graph} />));

    const inspector = screen.getByRole("complementary", {
      name: /Selected journey node inspector/i,
    });
    assert.match(
      inspector.textContent ?? "",
      /SIH Team Catalyst — Societal Innovation Collaboration Portal/
    );

    const toggleWarsSvgNode = container.querySelector(
      '[data-node-id="comp-toggle-wars"]'
    );
    assert.ok(toggleWarsSvgNode);
    fireEvent.keyDown(toggleWarsSvgNode, { key: "Enter" });
    assert.match(inspector.textContent ?? "", /Toggle Wars/);

    const listToggle = screen.getByRole("button", { name: "Structured List" });
    fireEvent.click(listToggle);
    assert.equal(listToggle.getAttribute("aria-pressed"), "true");

    const projectFilter = screen.getByRole("button", { name: "Projects" });
    fireEvent.click(projectFilter);

    const text = (container.textContent ?? "").toLowerCase();
    assert.equal(text.includes("the unwritten atlas"), false);
    assert.equal(text.includes("hax baby"), false);
    assert.equal(text.includes("codequezt"), false);
    assert.equal(text.includes("unsaidtalks"), false);

    const mobileExplorers = screen.getAllByLabelText(
      "Accessible Engineering Journey relationship explorer"
    );
    assert.ok(mobileExplorers.length >= 1);
  });
});
