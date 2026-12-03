import Link from "next/link";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { SocialLink } from "@/components/editorial/SocialLink";
import type { CompletedAchievementItem } from "@/lib/content/selectors";
import type { Competition } from "@/lib/schemas";

interface AchievementEntryProps {
  achievement: CompletedAchievementItem;
  competition?: Competition;
}

export function AchievementEntry({
  achievement,
  competition,
}: AchievementEntryProps) {
  return (
    <article className="flex flex-col justify-between border border-hairline bg-surface p-5 sm:p-6">
      <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <MetaLabel tone="accent" bordered>
            {competition?.participationStatus === "finalist"
              ? "Finalist"
              : "Shortlisted"}
          </MetaLabel>
          {competition?.date ? (
            <MetaLabel bordered>{competition.date}</MetaLabel>
          ) : null}
        </div>
        <MetaLabel
          tone={achievement.verifiedPublicly ? "live" : "manual"}
          bordered
        >
          {competition?.provenance.sourceType === "resume-supported"
            ? "Source: Supplied Résumé"
            : "Owner Supplied · Linked Repo"}
        </MetaLabel>
      </div>

      <h3 className="mt-4 text-lg font-semibold tracking-tight text-ink sm:text-xl">
        {achievement.title}
      </h3>
      {competition?.categoryLabel ? (
        <p className="mt-1 tabular-telemetry text-xs text-ink-muted uppercase">
          {competition.categoryLabel}
        </p>
      ) : null}

      <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
        {achievement.result}
      </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-hairline pt-3.5">
        {competition?.linkedProjectId ? (
          <Link
            href="/projects/societal-innovation-collaboration-portal"
            className="text-sm font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
          >
            View SIH Team Catalyst Case Study →
          </Link>
        ) : null}
        {competition?.verification?.proofUrl ? (
          <SocialLink
            href={competition.verification.proofUrl}
            label={competition.verification.proofLabel}
            variant="inline"
          />
        ) : null}
        {competition?.demoUrl ? (
          <SocialLink
            href={competition.demoUrl}
            label="Live Demo"
            variant="inline"
          />
        ) : null}
      </div>
    </article>
  );
}
