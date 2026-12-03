import { MetaLabel } from "@/components/editorial/MetaLabel";
import { SocialLink } from "@/components/editorial/SocialLink";
import { formatKolkataDateTimeLabel, formatShortHumanDate } from "@/lib/activity";
import type { SocialLink as SocialLinkType } from "@/lib/schemas";
import type { GitHubStatsEnvelope } from "@/lib/stats/normalizers/github";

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
  const badgeTone =
    dataState === "fresh"
      ? "live"
      : dataState === "stale"
        ? "cached"
        : "default";
  const badgeLabel =
    dataState === "fresh"
      ? "Fresh Live"
      : dataState === "stale"
        ? "Stale Cache"
        : "Unavailable";

  return (
    <section
      aria-label="GitHub public engineering profile and repositories"
      data-testid="github-stats-section"
      className="border border-hairline bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
              GitHub Profile &amp; Public Repositories
            </h3>
            <MetaLabel tone={badgeTone} bordered>
              {badgeLabel}
            </MetaLabel>
          </div>
          <p className="tabular-telemetry mt-1 text-xs text-ink-muted">
            @{handle} · Separated from DSA platform-reported solve totals
          </p>
        </div>

        <SocialLink
          href={profileUrl}
          label="Open GitHub Profile"
          variant="pill"
        />
      </div>

      {github?.profile ? (
        <div className="mt-5 space-y-5">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="border border-hairline bg-canvas/55 p-3">
              <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
                Public Repos
              </dt>
              <dd className="tabular-telemetry mt-1 text-2xl font-semibold text-ink">
                {github.profile.publicRepos}
              </dd>
            </div>
            <div className="border border-hairline bg-canvas/55 p-3">
              <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
                Followers
              </dt>
              <dd className="tabular-telemetry mt-1 text-2xl font-semibold text-ink">
                {github.profile.followers}
              </dd>
            </div>
            <div className="border border-hairline bg-canvas/55 p-3">
              <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
                Following
              </dt>
              <dd className="tabular-telemetry mt-1 text-2xl font-semibold text-ink">
                {github.profile.following}
              </dd>
            </div>
            <div className="border border-hairline bg-canvas/55 p-3">
              <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
                Last Updated
              </dt>
              <dd className="tabular-telemetry mt-1 text-xs font-medium text-ink">
                {github.updatedAt
                  ? formatKolkataDateTimeLabel(github.updatedAt)
                  : "Unavailable"}
              </dd>
            </div>
          </dl>

          {github.repositories.length > 0 ? (
            <div>
              <p className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
                Selected Public Repositories ({github.repositories.length})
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
                          "Public GitHub repository without description."}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-hairline/70 pt-2.5 tabular-telemetry text-[10px] text-ink-muted">
                      <span>Stars: {repo.stars}</span>
                      <span>
                        Updated: {formatShortHumanDate(repo.updatedAt.slice(0, 10))}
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
            GitHub REST Data Unavailable
          </p>
          <p className="mt-1">
            {github?.errorMessage ??
              "Live GitHub REST API data was not retrieved in this offline/fallback view."}
          </p>
        </div>
      )}

      <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
        {github?.disclosure ??
          "Public GitHub REST profile & repository summary. No synthetic contribution heatmap is fabricated without authenticated GraphQL scope."}
      </p>
    </section>
  );
}
