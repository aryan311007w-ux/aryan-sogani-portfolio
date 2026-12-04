import { MetaLabel } from "@/components/editorial/MetaLabel";
import { SocialLink } from "@/components/editorial/SocialLink";
import {
  formatShortHumanDate,
  isoTimestampToKolkataDateKey,
} from "@/lib/activity";
import type { SocialLink as SocialLinkType } from "@/lib/schemas";
import type { GitHubStatsEnvelope } from "@/lib/stats/normalizers/github";
import { PlatformBrandLogo } from "./PlatformBrandLogo";

interface GitHubStatsSectionProps {
  github?: GitHubStatsEnvelope | null;
  fallbackProfile?: SocialLinkType;
}

export function GitHubStatsSection({
  github,
  fallbackProfile,
}: GitHubStatsSectionProps) {
  const handle = github?.handle ?? fallbackProfile?.handle ?? "aryan311007w-ux";
  const profileUrl =
    github?.profileUrl ??
    fallbackProfile?.url ??
    `https://github.com/${handle}`;

  const dataState = github?.dataState ?? "unavailable";

  return (
    <section
      aria-label="GitHub public engineering profile and repositories"
      data-testid="github-stats-section"
      className="border border-hairline bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-hairline bg-subtle/60">
            <PlatformBrandLogo platform="github" size={20} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                GitHub Repositories
              </h3>
              {dataState === "stale" ? (
                <MetaLabel tone="cached" bordered>
                  Cached
                </MetaLabel>
              ) : null}
            </div>
            <p className="tabular-telemetry mt-0.5 text-xs text-ink-muted">
              @{handle}
            </p>
          </div>
        </div>

        <SocialLink
          href={profileUrl}
          label="Open GitHub Profile"
          variant="pill"
        />
      </div>

      {github?.profile ? (
        <div className="mt-5 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border border-hairline bg-canvas/55 px-4 py-3">
            <div className="flex items-baseline gap-3">
              <span className="tabular-telemetry text-2xl font-semibold text-ink">
                {github.profile.publicRepos}
              </span>
              <span className="text-xs text-ink-secondary">
                Public repositories
              </span>
            </div>
            {github.updatedAt ? (
              <span className="tabular-telemetry text-[11px] text-ink-muted">
                Updated{" "}
                {formatShortHumanDate(
                  isoTimestampToKolkataDateKey(github.updatedAt)
                )}
              </span>
            ) : null}
          </div>

          {github.repositories.length > 0 ? (
            <div>
              <p className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
                Selected Repositories ({github.repositories.length})
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {github.repositories.map((repo) => (
                  <article
                    key={repo.id}
                    className="flex flex-col justify-between border border-hairline bg-canvas/45 p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-semibold text-ink underline decoration-hairline underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                        >
                          {repo.name}
                        </a>
                        {repo.language ? (
                          <span className="tabular-telemetry shrink-0 border border-hairline bg-surface px-1.5 py-0.5 text-[10px] text-ink-secondary">
                            {repo.language}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                        {repo.description ??
                          "Public repository without description."}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-hairline/70 pt-2.5 tabular-telemetry text-[10px] text-ink-muted">
                      <span>Stars: {repo.stars}</span>
                      <span>
                        Updated {formatShortHumanDate(repo.updatedAt.slice(0, 10))}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-4 border border-hairline bg-subtle/40 p-4 text-xs leading-relaxed text-ink-secondary">
          <p className="tabular-telemetry font-semibold text-ink uppercase">
            GitHub Overview Unavailable
          </p>
          <p className="mt-1">
            Repository feed unavailable offline — direct profile link remains
            active above.
          </p>
        </div>
      )}
    </section>
  );
}
