import { MetaLabel } from "@/components/editorial/MetaLabel";
import { SocialLink } from "@/components/editorial/SocialLink";
import {
  formatKolkataDateTimeLabel,
  formatShortHumanDate,
  type NormalizedPlatformStatsRecord,
  type PlatformStatsFreshnessState,
} from "@/lib/activity";

interface PlatformSolveSummaryProps {
  platforms: readonly NormalizedPlatformStatsRecord[];
}

function getPlatformBadgeMeta(platform: NormalizedPlatformStatsRecord): {
  tone: "live" | "cached" | "baseline" | "default";
  label: string;
} {
  const state: PlatformStatsFreshnessState = platform.dataState;
  switch (state) {
    case "fresh":
      return { tone: "live", label: "Fresh Live" };
    case "stale":
      return { tone: "cached", label: "Stale Cache" };
    case "historical-fallback":
      return {
        tone: "baseline",
        label: platform.snapshotDate
          ? `Historical · ${formatShortHumanDate(platform.snapshotDate)}`
          : "Historical Fallback",
      };
    case "unavailable":
      return { tone: "default", label: "Unavailable" };
  }
}

export function PlatformSolveSummary({
  platforms,
}: PlatformSolveSummaryProps) {
  return (
    <div className="grid grid-cols-1 divide-y divide-hairline border border-hairline bg-surface md:grid-cols-3 md:divide-x md:divide-y-0">
      {platforms.map((platform) => {
        const badge = getPlatformBadgeMeta(platform);
        const ttlHours = Math.round(platform.cachePolicy.revalidateSeconds / 3600);

        return (
          <article
            key={platform.platform}
            data-platform={platform.platform}
            data-state={platform.dataState}
            className="flex flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-hairline pb-3">
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-ink">
                    {platform.platformName}
                  </h3>
                  <p className="tabular-telemetry mt-0.5 text-xs text-ink-muted">
                    @{platform.handle}
                  </p>
                </div>
                <MetaLabel tone={badge.tone} bordered>
                  {badge.label}
                </MetaLabel>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-3">
                <span className="text-xs text-ink-secondary">
                  Platform-reported solves
                </span>
                <span
                  className={`tabular-telemetry text-3xl font-semibold tracking-tight ${
                    platform.dataState === "unavailable"
                      ? "text-ink-muted"
                      : "text-ink"
                  }`}
                >
                  {platform.solvedDisplayValue}
                </span>
              </div>

              {platform.secondaryMetric ? (
                <div className="mt-2.5 flex items-baseline justify-between gap-3 border-t border-hairline/70 pt-2.5">
                  <span className="text-xs text-ink-secondary">
                    {platform.secondaryMetric.label}
                  </span>
                  <span className="tabular-telemetry text-lg font-semibold text-accent">
                    {platform.secondaryMetric.displayValue}
                  </span>
                </div>
              ) : null}

              {platform.difficultyBreakdown ? (
                <div className="mt-2.5 flex flex-wrap gap-2 border-t border-hairline/70 pt-2.5 tabular-telemetry text-[11px] text-ink-secondary">
                  {typeof platform.difficultyBreakdown.basic === "number" ? (
                    <span className="border border-hairline bg-canvas/60 px-2 py-0.5">
                      Basic {platform.difficultyBreakdown.basic}
                    </span>
                  ) : null}
                  {typeof platform.difficultyBreakdown.easy === "number" ? (
                    <span className="border border-hairline bg-canvas/60 px-2 py-0.5">
                      Easy {platform.difficultyBreakdown.easy}
                    </span>
                  ) : null}
                  {typeof platform.difficultyBreakdown.medium === "number" ? (
                    <span className="border border-hairline bg-canvas/60 px-2 py-0.5">
                      Med {platform.difficultyBreakdown.medium}
                    </span>
                  ) : null}
                  {typeof platform.difficultyBreakdown.hard === "number" ? (
                    <span className="border border-hairline bg-canvas/60 px-2 py-0.5">
                      Hard {platform.difficultyBreakdown.hard}
                    </span>
                  ) : null}
                </div>
              ) : null}

              <dl className="mt-3.5 space-y-2 border-t border-hairline/70 pt-3 text-[11px]">
                <div>
                  <dt className="tabular-telemetry tracking-wider text-ink-muted uppercase">
                    Counting Rule
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    {platform.countingRule}
                  </dd>
                </div>
                {platform.statsExtra?.contestsAttended ? (
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="tabular-telemetry tracking-wider text-ink-muted uppercase">
                      Rated Contests
                    </dt>
                    <dd className="tabular-telemetry text-ink-secondary">
                      {platform.statsExtra.contestsAttended}
                    </dd>
                  </div>
                ) : null}
                {platform.historyCompleteness ? (
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="tabular-telemetry tracking-wider text-ink-muted uppercase">
                      History Scope
                    </dt>
                    <dd className="tabular-telemetry text-ink-secondary uppercase">
                      {platform.historyCompleteness}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="tabular-telemetry tracking-wider text-ink-muted uppercase">
                    Cache / Sync
                  </dt>
                  <dd className="tabular-telemetry text-ink-secondary">
                    {ttlHours}h TTL · {platform.cacheStatus}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="tabular-telemetry tracking-wider text-ink-muted uppercase">
                    Timestamp
                  </dt>
                  <dd className="tabular-telemetry text-ink-secondary">
                    {platform.updatedAt
                      ? formatKolkataDateTimeLabel(platform.updatedAt)
                      : "Not synced"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-5 border-t border-hairline pt-3.5">
              {platform.errorMessage ? (
                <p className="mb-2 tabular-telemetry text-[11px] text-accent">
                  Sync error: {platform.errorMessage}
                </p>
              ) : null}
              <p className="mb-3 text-xs leading-relaxed text-ink-muted">
                {platform.sourceNote}
              </p>
              <SocialLink
                href={platform.profileUrl}
                label={`View ${platform.platformName} Profile`}
                variant="inline"
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}
