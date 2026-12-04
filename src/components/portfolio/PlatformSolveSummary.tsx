import { MetaLabel } from "@/components/editorial/MetaLabel";
import { SocialLink } from "@/components/editorial/SocialLink";
import {
  formatShortHumanDate,
  type CodingPlatformId,
  type NormalizedPlatformStatsRecord,
} from "@/lib/activity";
import { PlatformBrandLogo } from "./PlatformBrandLogo";

interface PlatformSolveSummaryProps {
  platforms: readonly NormalizedPlatformStatsRecord[];
}

const SOLVE_UNIT_LABEL: Record<CodingPlatformId, string> = {
  leetcode: "Accepted problems",
  codeforces: "Distinct solved",
  geeksforgeeks: "Problems solved",
};

function formatCodeforcesRank(rawRank: string): string {
  return rawRank
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function getCompactStatusBadge(platform: NormalizedPlatformStatsRecord): {
  tone: "cached" | "baseline" | "default";
  label: string;
} | null {
  switch (platform.dataState) {
    case "fresh":
      return null;
    case "stale":
      return { tone: "cached", label: "Cached" };
    case "historical-fallback":
      return {
        tone: "baseline",
        label: platform.snapshotDate
          ? formatShortHumanDate(platform.snapshotDate)
          : "Snapshot",
      };
    case "unavailable":
      return { tone: "default", label: "Unavailable" };
  }
}

export function PlatformSolveSummary({
  platforms,
}: PlatformSolveSummaryProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {platforms.map((platform) => {
        const compactStatus = getCompactStatusBadge(platform);
        const breakdown = platform.difficultyBreakdown;
        const hasGfgDifficulty =
          platform.platform === "geeksforgeeks" &&
          breakdown &&
          (typeof breakdown.basic === "number" ||
            typeof breakdown.easy === "number" ||
            typeof breakdown.medium === "number" ||
            typeof breakdown.hard === "number");
        const hasLeetCodeDifficulty =
          platform.platform === "leetcode" &&
          breakdown &&
          (typeof breakdown.easy === "number" ||
            typeof breakdown.medium === "number" ||
            typeof breakdown.hard === "number");

        const cfRating =
          platform.platform === "codeforces"
            ? (platform.statsExtra?.rating ??
              platform.secondaryMetric?.numericValue ??
              null)
            : null;
        const cfRank =
          platform.platform === "codeforces" && platform.statsExtra?.rank
            ? formatCodeforcesRank(platform.statsExtra.rank)
            : null;

        return (
          <article
            key={platform.platform}
            data-platform={platform.platform}
            data-state={platform.dataState}
            className="platform-card flex flex-col justify-between border p-5 sm:p-6"
          >
            <div>
              {/* Brand Logo + Platform Identity */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="platform-logo-badge flex h-10 w-10 shrink-0 items-center justify-center border">
                    <PlatformBrandLogo platform={platform.platform} size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold tracking-tight text-ink">
                      {platform.platformName}
                    </h3>
                    <p className="tabular-telemetry truncate text-xs text-ink-muted">
                      @{platform.handle}
                    </p>
                  </div>
                </div>

                {compactStatus ? (
                  <MetaLabel tone={compactStatus.tone} bordered>
                    {compactStatus.label}
                  </MetaLabel>
                ) : null}
              </div>

              {/* Primary Solve Count */}
              <div className="mt-5">
                <p
                  data-testid={`platform-count-${platform.platform}`}
                  className={`tabular-telemetry text-4xl leading-none font-semibold tracking-tight ${
                    platform.dataState === "unavailable"
                      ? "text-ink-muted"
                      : "text-ink"
                  }`}
                >
                  {platform.solvedDisplayValue}
                </p>
                <p className="mt-1.5 text-xs text-ink-secondary">
                  {SOLVE_UNIT_LABEL[platform.platform]}
                </p>
              </div>

              {/* Visually Subordinate Platform Details */}
              {hasLeetCodeDifficulty ? (
                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-hairline/70 pt-3.5 tabular-telemetry text-xs">
                  {typeof breakdown.easy === "number" ? (
                    <div className="border border-hairline bg-surface/80 px-2.5 py-1.5">
                      <dt className="text-[10px] tracking-wider text-ink-muted uppercase">
                        Easy
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {breakdown.easy}
                      </dd>
                    </div>
                  ) : null}
                  {typeof breakdown.medium === "number" ? (
                    <div className="border border-hairline bg-surface/80 px-2.5 py-1.5">
                      <dt className="text-[10px] tracking-wider text-ink-muted uppercase">
                        Medium
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {breakdown.medium}
                      </dd>
                    </div>
                  ) : null}
                  {typeof breakdown.hard === "number" ? (
                    <div className="border border-hairline bg-surface/80 px-2.5 py-1.5">
                      <dt className="text-[10px] tracking-wider text-ink-muted uppercase">
                        Hard
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {breakdown.hard}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}

              {platform.platform === "codeforces" &&
              (cfRating !== null || cfRank !== null) ? (
                <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-hairline/70 pt-3.5 tabular-telemetry text-xs">
                  {cfRating !== null ? (
                    <div className="border border-hairline bg-surface/80 px-2.5 py-1.5">
                      <dt className="text-[10px] tracking-wider text-ink-muted uppercase">
                        Rating
                      </dt>
                      <dd className="platform-accent-text mt-0.5 font-semibold">
                        {cfRating}
                      </dd>
                    </div>
                  ) : null}
                  {cfRank !== null ? (
                    <div className="border border-hairline bg-surface/80 px-2.5 py-1.5">
                      <dt className="text-[10px] tracking-wider text-ink-muted uppercase">
                        Rank
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {cfRank}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}

              {hasGfgDifficulty ? (
                <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-hairline/70 pt-3.5 tabular-telemetry text-xs sm:grid-cols-4 md:grid-cols-2">
                  {typeof breakdown.basic === "number" ? (
                    <div className="border border-hairline bg-surface/80 px-2.5 py-1.5">
                      <dt className="text-[10px] tracking-wider text-ink-muted uppercase">
                        Basic
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {breakdown.basic}
                      </dd>
                    </div>
                  ) : null}
                  {typeof breakdown.easy === "number" ? (
                    <div className="border border-hairline bg-surface/80 px-2.5 py-1.5">
                      <dt className="text-[10px] tracking-wider text-ink-muted uppercase">
                        Easy
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {breakdown.easy}
                      </dd>
                    </div>
                  ) : null}
                  {typeof breakdown.medium === "number" ? (
                    <div className="border border-hairline bg-surface/80 px-2.5 py-1.5">
                      <dt className="text-[10px] tracking-wider text-ink-muted uppercase">
                        Medium
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {breakdown.medium}
                      </dd>
                    </div>
                  ) : null}
                  {typeof breakdown.hard === "number" ? (
                    <div className="border border-hairline bg-surface/80 px-2.5 py-1.5">
                      <dt className="text-[10px] tracking-wider text-ink-muted uppercase">
                        Hard
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {breakdown.hard}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}
            </div>

            <div className="mt-5 border-t border-hairline/70 pt-3.5">
              {platform.dataState === "unavailable" ? (
                <p className="mb-2 tabular-telemetry text-[11px] text-ink-muted">
                  Unavailable — excluded from aggregate total.
                </p>
              ) : null}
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
