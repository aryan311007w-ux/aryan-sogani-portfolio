import { MetaLabel } from "@/components/editorial/MetaLabel";
import { MotionReveal } from "@/components/editorial/MotionReveal";
import { SocialLink } from "@/components/editorial/SocialLink";
import type {
  HistoricalPlatformBaseline,
  SocialLink as SocialLinkType,
} from "@/lib/schemas";
import { ProfileMetric } from "./ProfileMetric";

interface CodingSnapshotLedgerProps {
  baselines: readonly HistoricalPlatformBaseline[];
  socials: readonly SocialLinkType[];
}

const PLATFORM_DISPLAY_NAMES: Record<
  HistoricalPlatformBaseline["provider"],
  string
> = {
  github: "GitHub",
  leetcode: "LeetCode",
  codeforces: "Codeforces",
  geeksforgeeks: "GeeksforGeeks",
};

export function CodingSnapshotLedger({
  baselines,
  socials,
}: CodingSnapshotLedgerProps) {
  const githubProfile = socials.find((s) => s.platform === "github");
  const linkedinProfile = socials.find((s) => s.platform === "linkedin");

  return (
    <MotionReveal>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 border border-status-baseline/40 bg-subtle/60 p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <MetaLabel tone="baseline" bordered>
              HISTORICAL SNAPSHOT — 30 NOVEMBER 2026
            </MetaLabel>
            <span className="tabular-telemetry text-xs text-ink-secondary">
              NOT LIVE DATA
            </span>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            Owner-supplied baseline figures recorded on 30 November 2026. Live
            platform synchronization is deferred to Milestone 4.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {githubProfile ? (
            <article className="flex flex-col justify-between border border-hairline bg-surface p-5">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-hairline pb-3">
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-ink">
                      GitHub
                    </h3>
                    <p className="tabular-telemetry mt-0.5 text-xs text-ink-muted">
                      @{githubProfile.handle}
                    </p>
                  </div>
                  <MetaLabel bordered>Verified Profile Link</MetaLabel>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  Public repositories and development activity hosted on GitHub.
                  Live repository and commit telemetry will connect in Milestone 4.
                </p>
              </div>
              <div className="mt-5 border-t border-hairline pt-3.5">
                <p className="mb-3 text-xs leading-relaxed text-ink-muted">
                  No historical numeric snapshot assumed; direct repository link
                  verified.
                </p>
                <SocialLink
                  href={githubProfile.url}
                  label="View GitHub Profile"
                  variant="inline"
                />
              </div>
            </article>
          ) : null}

          {baselines.map((snapshot) => (
            <ProfileMetric
              key={snapshot.provider}
              platformName={PLATFORM_DISPLAY_NAMES[snapshot.provider]}
              handle={snapshot.handle}
              profileUrl={snapshot.profileUrl}
              badgeText="Historical · 30 Nov 2026"
              badgeTone="baseline"
              metrics={snapshot.metrics}
              footnote={snapshot.sourceNote}
            />
          ))}
        </div>

        {linkedinProfile ? (
          <div className="flex flex-col justify-between gap-3 border border-hairline bg-surface px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
                Professional Network
              </p>
              <p className="mt-1 text-sm font-medium text-ink">
                LinkedIn — @{linkedinProfile.handle}
              </p>
            </div>
            <SocialLink
              href={linkedinProfile.url}
              label="Open LinkedIn Profile"
              variant="pill"
            />
          </div>
        ) : null}
      </div>
    </MotionReveal>
  );
}
