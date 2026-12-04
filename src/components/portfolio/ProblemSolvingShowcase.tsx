import { Fragment } from "react";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { MotionReveal } from "@/components/editorial/MotionReveal";
import { SocialLink } from "@/components/editorial/SocialLink";
import {
  buildProductionProblemSolvingData,
  formatKolkataDateTimeLabel,
  PLATFORM_METRIC_CONFIG,
  serializeCompactHeatmapActivity,
  type AggregateDataState,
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

function getAggregateBadge(summary: ProblemSolvingShowcaseData["summary"]): {
  tone: "live" | "cached" | "baseline" | "default";
  label: string;
  sublabel: string;
} {
  const state: AggregateDataState = summary.aggregateState;
  switch (state) {
    case "fresh":
      return {
        tone: "live",
        label: "FRESH · LIVE VERIFIED TOTALS",
        sublabel: "ALL THREE PROVIDERS SYNCHRONIZED",
      };
    case "stale":
      return {
        tone: "cached",
        label: "STALE · LAST KNOWN GOOD CACHE",
        sublabel: "SERVING RETAINED CACHE PENDING REFRESH",
      };
    case "partial":
      return {
        tone: "cached",
        label: `PARTIAL · ${summary.syncedPlatforms.length} OF 3 SYNCED`,
        sublabel: `UNAVAILABLE EXCLUDED: ${summary.unsyncedPlatforms
          .map((id) => PLATFORM_METRIC_CONFIG[id].displayName.toUpperCase())
          .join(", ")}`,
      };
    case "historical-fallback":
      return {
        tone: "baseline",
        label: summary.snapshotHumanDate
          ? summary.snapshotDate === "2026-11-30"
            ? "HISTORICAL SNAPSHOT — 30 NOVEMBER 2026"
            : `HISTORICAL FALLBACK — ${summary.snapshotHumanDate.toUpperCase()}`
          : "HISTORICAL FALLBACK",
        sublabel: "NOT LIVE DATA · REPLACED AUTOMATICALLY IN M5",
      };
    case "unavailable":
      return {
        tone: "default",
        label: "PROVIDERS UNAVAILABLE",
        sublabel: "NO VERIFIED COUNTS AVAILABLE · NEVER COERCED TO ZERO",
      };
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
  const badge = getAggregateBadge(summary);
  const githubProfile = socials.find((s) => s.platform === "github");
  const linkedinProfile = socials.find((s) => s.platform === "linkedin");

  const codeforcesPlatform = summary.platforms.find(
    (p) => p.platform === "codeforces"
  );
  const codeforcesRating = codeforcesPlatform?.secondaryMetric;
  const contributingPlatforms = summary.platforms.filter(
    (p) => p.dataState !== "unavailable" && p.solvedCount !== null
  );

  return (
    <MotionReveal>
      <div
        data-aggregate-state={summary.aggregateState}
        className="min-w-0 space-y-6"
      >
        {/* Dynamic Editorial Aggregate + State / Timestamp / Disclosure Banner */}
        <div className="border border-hairline bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <div className="flex flex-wrap items-center gap-3">
              <MetaLabel tone={badge.tone} bordered>
                {badge.label}
              </MetaLabel>
              <span className="tabular-telemetry text-xs text-ink-secondary">
                {badge.sublabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 tabular-telemetry text-xs text-ink-muted">
              <span>
                LAST UPDATED:{" "}
                <strong className="font-medium text-ink">
                  {summary.lastUpdatedAt
                    ? formatKolkataDateTimeLabel(summary.lastUpdatedAt)
                    : "UNAVAILABLE"}
                </strong>
              </span>
              <span>TIMEZONE: {showcaseData.timezone}</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="tabular-telemetry text-xs tracking-widest text-accent uppercase">
                {summary.aggregateLabel}
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-2">
                <p
                  data-testid="aggregate-solves-value"
                  className="tabular-telemetry text-[clamp(3.25rem,6vw,5.25rem)] leading-none font-semibold tracking-tight text-ink"
                >
                  {summary.aggregateDisplayValue}
                </p>
                <p className="font-serif text-xl text-ink-secondary italic sm:text-2xl">
                  {summary.aggregateState === "unavailable"
                    ? "Platform statistics are currently unavailable."
                    : `Problems solved across ${contributingPlatforms.length} coding ${
                        contributingPlatforms.length === 1
                          ? "platform"
                          : "platforms"
                      }.`}
                </p>
              </div>

              {contributingPlatforms.length > 0 ? (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">
                  {summary.aggregateState === "historical-fallback" &&
                  summary.snapshotHumanDate
                    ? `Historical fallback totals recorded ${summary.snapshotHumanDate} (`
                    : "Calculated dynamically from normalized provider statistics ("}
                  {contributingPlatforms.map((platform, idx) => (
                    <Fragment key={platform.platform}>
                      {idx > 0 ? ", " : null}
                      {platform.platformName}{" "}
                      <span className="tabular-telemetry font-medium text-ink">
                        {platform.solvedDisplayValue}
                      </span>
                    </Fragment>
                  ))}
                  ).
                </p>
              ) : (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">
                  None of the three statistics providers returned verified
                  counts; missing metrics remain marked Unavailable rather than
                  zero.
                </p>
              )}

              {summary.unsyncedPlatforms.length > 0 ? (
                <p
                  role="note"
                  className="mt-3 border-l-2 border-status-cached bg-subtle/50 px-3 py-2 tabular-telemetry text-xs text-ink"
                >
                  Partial synchronization: missing count for{" "}
                  {summary.unsyncedPlatforms
                    .map((id) => PLATFORM_METRIC_CONFIG[id].displayName)
                    .join(", ")}{" "}
                  (excluded from total; not treated as 0).
                </p>
              ) : null}

              {/* Individual Platform Synchronization Status Strip */}
              <div className="mt-4 flex flex-wrap gap-2">
                {summary.platforms.map((platform) => (
                  <span
                    key={platform.platform}
                    className="inline-flex items-center gap-1.5 border border-hairline bg-canvas/70 px-2.5 py-1 tabular-telemetry text-[11px] text-ink-secondary"
                  >
                    <span className="font-semibold text-ink">
                      {platform.platformName}:
                    </span>
                    <span className="uppercase">{platform.dataState}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-hairline pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              {codeforcesRating ? (
                <div className="mb-4 flex items-baseline justify-between border-b border-hairline pb-3">
                  <div>
                    <p className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
                      Codeforces {codeforcesRating.label}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {codeforcesPlatform?.dataState === "historical-fallback" &&
                      summary.snapshotHumanDate
                        ? `Recorded ${summary.snapshotHumanDate}`
                        : `Provider state: ${codeforcesPlatform?.dataState}`}
                    </p>
                  </div>
                  <p className="tabular-telemetry text-3xl font-semibold text-accent">
                    {codeforcesRating.displayValue}
                  </p>
                </div>
              ) : null}

              <div className="space-y-2">
                <p className="tabular-telemetry text-[11px] font-semibold tracking-wider text-ink uppercase">
                  Data Scope &amp; Non-Deduplication Disclosure
                </p>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {summary.honestyDisclosure}
                </p>
                <p className="tabular-telemetry text-[11px] text-ink-muted">
                  {summary.cacheRevalidationSummary}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Normalized Per-Platform Provider Summary & Counting Rules */}
        <PlatformSolveSummary platforms={summary.platforms} />

        {/* 365-Day Activity Heatmap Centrepiece */}
        <CodingActivityHeatmap
          compactActivity={compactActivity}
          providers={providers}
          anchorDate={showcaseData.anchorDate}
        />

        {/* GitHub Public Profile & Repositories (separated from DSA totals) */}
        <GitHubStatsSection
          github={githubStats}
          fallbackProfile={githubProfile}
        />

        {/* Professional Network Link (LinkedIn) */}
        {linkedinProfile ? (
          <div className="flex flex-col justify-between gap-4 border border-hairline bg-surface px-5 py-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
                Professional Network
              </p>
              <p className="text-xs text-ink-secondary">
                Verified LinkedIn profile link.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SocialLink
                href={linkedinProfile.url}
                label="LinkedIn"
                handle={linkedinProfile.handle}
                variant="pill"
              />
            </div>
          </div>
        ) : null}
      </div>
    </MotionReveal>
  );
}
