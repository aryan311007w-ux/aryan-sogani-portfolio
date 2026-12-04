import { MetaLabel } from "@/components/editorial/MetaLabel";
import { MotionReveal } from "@/components/editorial/MotionReveal";
import { SocialLink } from "@/components/editorial/SocialLink";
import {
  buildProductionProblemSolvingData,
  formatShortHumanDate,
  isoTimestampToKolkataDateKey,
  PLATFORM_METRIC_CONFIG,
  serializeCompactHeatmapActivity,
  type ProblemSolvingShowcaseData,
} from "@/lib/activity";
import type {
  HistoricalPlatformBaseline,
  SocialLink as SocialLinkType,
} from "@/lib/schemas";
import type { GitHubStatsEnvelope } from "@/lib/stats/normalizers/github";
import { CodingActivityHeatmap } from "./CodingActivityHeatmap";
import { GitHubStatsSection } from "./GitHubStatsSection";
import { PlatformSolveSummary } from "./PlatformSolveSummary";

interface ProblemSolvingShowcaseProps {
  baselines: readonly HistoricalPlatformBaseline[];
  socials: readonly SocialLinkType[];
  initialData?: ProblemSolvingShowcaseData;
  githubStats?: GitHubStatsEnvelope | null;
}

function getAggregateStatusPill(
  summary: ProblemSolvingShowcaseData["summary"]
): { tone: "cached" | "baseline" | "default"; label: string } | null {
  switch (summary.aggregateState) {
    case "fresh":
      return null;
    case "stale":
      return { tone: "cached", label: "Cached Totals" };
    case "partial":
      return {
        tone: "cached",
        label: `Partial · ${summary.syncedPlatforms.length} of 3 Synced`,
      };
    case "historical-fallback":
      return {
        tone: "baseline",
        label: summary.snapshotDate
          ? `Historical Snapshot · ${formatShortHumanDate(summary.snapshotDate)}`
          : "Historical Snapshot",
      };
    case "unavailable":
      return { tone: "default", label: "Unavailable" };
  }
}

export function ProblemSolvingShowcase({
  baselines,
  socials,
  initialData,
  githubStats,
}: ProblemSolvingShowcaseProps) {
  const showcaseData =
    initialData ?? buildProductionProblemSolvingData(baselines, socials);

  const { summary, providers, days } = showcaseData;
  const compactActivity = serializeCompactHeatmapActivity(
    days,
    showcaseData.anchorDate
  );

  const githubProfile = socials.find((s) => s.platform === "github");
  const linkedinProfile = socials.find((s) => s.platform === "linkedin");

  const statusPill = getAggregateStatusPill(summary);
  const contributingCount = summary.platforms.filter(
    (p) => p.dataState !== "unavailable" && p.solvedCount !== null
  ).length;

  const updatedDateKey = summary.lastUpdatedAt
    ? isoTimestampToKolkataDateKey(summary.lastUpdatedAt)
    : summary.snapshotDate;

  const unsyncedLabel = summary.unsyncedPlatforms
    .map((id) => PLATFORM_METRIC_CONFIG[id].displayName)
    .join(", ");

  return (
    <MotionReveal>
      <div
        data-aggregate-state={summary.aggregateState}
        className="min-w-0 space-y-6"
      >
        {/* Main Aggregate Total */}
        <div className="border border-hairline bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="tabular-telemetry text-xs tracking-widest text-accent uppercase">
              PLATFORM-REPORTED SOLVES
            </p>
            {statusPill ? (
              <MetaLabel tone={statusPill.tone} bordered>
                {statusPill.label}
              </MetaLabel>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <p
              data-testid="aggregate-solves-value"
              className="tabular-telemetry text-[clamp(3.25rem,6vw,5.25rem)] leading-none font-semibold tracking-tight text-ink"
            >
              {summary.aggregateDisplayValue}
            </p>
            <p className="font-serif text-xl text-ink-secondary italic sm:text-2xl">
              {summary.aggregateState === "unavailable"
                ? "Platform statistics are currently unavailable."
                : contributingCount === 3
                  ? "Problems solved across three platforms."
                  : `Problems solved across ${contributingCount} coding ${
                      contributingCount === 1 ? "platform" : "platforms"
                    }.`}
            </p>
          </div>

          {summary.unsyncedPlatforms.length > 0 ? (
            <p
              role="note"
              className="mt-3 border-l-2 border-status-cached bg-subtle/50 px-3 py-2 tabular-telemetry text-xs text-ink"
            >
              Unavailable excluded (not counted as zero): {unsyncedLabel}.
            </p>
          ) : null}

          <p className="mt-3 text-xs leading-relaxed text-ink-muted">
            Total combines platform-reported solves; the same problem may exist
            on more than one platform.
          </p>
        </div>

        {/* Three Colorful Coding Platform Cards */}
        <PlatformSolveSummary platforms={summary.platforms} />

        {/* Single Global Last-Updated Timestamp */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 tabular-telemetry text-xs text-ink-muted">
          <p data-testid="global-stats-updated">
            {summary.aggregateState === "unavailable" || !updatedDateKey
              ? "Synchronization unavailable"
              : summary.aggregateState === "historical-fallback"
                ? `Snapshot ${formatShortHumanDate(updatedDateKey)}`
                : `Updated ${formatShortHumanDate(updatedDateKey)}`}
          </p>
          {summary.aggregateState === "stale" ? (
            <span>Serving cached counts pending next sync</span>
          ) : null}
        </div>

        {/* 365-Day Coding Activity Heatmap */}
        <CodingActivityHeatmap
          compactActivity={compactActivity}
          providers={providers}
          anchorDate={showcaseData.anchorDate}
        />

        {/* GitHub Section (Separate from DSA totals) */}
        <GitHubStatsSection
          github={githubStats}
          fallbackProfile={githubProfile}
        />

        {linkedinProfile ? (
          <div className="flex flex-col justify-between gap-4 border border-hairline bg-surface px-5 py-4 sm:flex-row sm:items-center">
            <div className="space-y-0.5">
              <p className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
                Professional Network
              </p>
              <p className="text-xs text-ink-secondary">
                Connect on LinkedIn.
              </p>
            </div>
            <SocialLink
              href={linkedinProfile.url}
              label="LinkedIn"
              handle={linkedinProfile.handle}
              variant="pill"
            />
          </div>
        ) : null}
      </div>
    </MotionReveal>
  );
}
