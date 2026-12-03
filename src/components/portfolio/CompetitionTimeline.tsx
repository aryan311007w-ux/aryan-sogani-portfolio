import { MetaLabel } from "@/components/editorial/MetaLabel";
import { SocialLink } from "@/components/editorial/SocialLink";
import type { Competition } from "@/lib/schemas";

interface CompetitionTimelineProps {
  entries: readonly Competition[];
}

export function CompetitionTimeline({ entries }: CompetitionTimelineProps) {
  return (
    <div className="divide-y divide-hairline border border-hairline bg-surface">
      {entries.map((entry) => (
        <article key={entry.id} className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <MetaLabel bordered>{entry.categoryLabel}</MetaLabel>
              <MetaLabel bordered>Participant</MetaLabel>
              {entry.organizer ? (
                <span className="tabular-telemetry text-xs text-ink-muted">
                  {entry.organizer}
                </span>
              ) : null}
            </div>
            <MetaLabel tone="live" bordered>
              Verified Public Links
            </MetaLabel>
          </div>

          <h3 className="mt-3 text-lg font-semibold tracking-tight text-ink">
            {entry.eventName}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {entry.summary}
          </p>

          {entry.associatedProjectMeta ? (
            <div className="mt-3 border-l-2 border-accent-signal bg-subtle/60 px-3.5 py-2.5 text-xs text-ink-secondary">
              <span className="font-semibold text-ink">
                Associated Project — {entry.associatedProjectMeta.title}:
              </span>{" "}
              {entry.associatedProjectMeta.summary}
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-5">
            {entry.eventUrl ? (
              <SocialLink
                href={entry.eventUrl}
                label="Official Event"
                variant="inline"
              />
            ) : null}
            {entry.demoUrl ? (
              <SocialLink
                href={entry.demoUrl}
                label="Demo Video"
                variant="inline"
              />
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
