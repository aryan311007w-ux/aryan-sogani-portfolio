import { MetaLabel } from "@/components/editorial/MetaLabel";
import { MotionReveal } from "@/components/editorial/MotionReveal";
import type { EducationEntry } from "@/lib/schemas";

interface EducationSectionProps {
  entries: readonly EducationEntry[];
}

export function EducationSection({ entries }: EducationSectionProps) {
  return (
    <MotionReveal>
      <div className="space-y-6">
        {entries.map((entry) => (
          <article
            key={entry.id}
            className="border border-hairline bg-surface p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-ink">
                  {entry.institution}
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">{entry.degree}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <MetaLabel tone="accent" bordered>
                  {entry.startDate}–{entry.endDate}
                </MetaLabel>
                {entry.gpa ? (
                  <MetaLabel bordered>CGPA {entry.gpa}</MetaLabel>
                ) : null}
              </div>
            </div>

            {entry.relevantCoursework.length > 0 ? (
              <div className="mt-5">
                <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
                  Relevant Coursework
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {entry.relevantCoursework.map((course) => (
                    <li
                      key={course}
                      className="flex items-center gap-2.5 border border-hairline bg-subtle/40 px-3.5 py-2.5 text-sm text-ink"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-block h-1.5 w-1.5 shrink-0 bg-accent-signal"
                      />
                      <span>{course}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </MotionReveal>
  );
}
