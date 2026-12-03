import { MotionReveal } from "@/components/editorial/MotionReveal";
import type { Profile } from "@/lib/schemas";

interface AboutSectionProps {
  profile: Profile;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <MotionReveal>
      <div className="border border-hairline bg-surface p-6 sm:p-8">
        <div className="max-w-2xl space-y-4">
          {profile.aboutParagraphs.map((paragraph, index) => (
            <p
              key={paragraph}
              className={
                index === 0
                  ? "text-lg leading-relaxed font-medium text-ink sm:text-xl"
                  : "text-base leading-relaxed text-ink-secondary"
              }
            >
              {paragraph}
            </p>
          ))}
        </div>

        <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-hairline pt-6 sm:grid-cols-3">
          <div>
            <dt className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
              Focus
            </dt>
            <dd className="mt-1 text-sm font-medium text-ink">
              {profile.headline}
            </dd>
          </div>
          <div>
            <dt className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
              Base
            </dt>
            <dd className="mt-1 text-sm font-medium text-ink">
              {profile.location}
            </dd>
          </div>
          <div>
            <dt className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
              Academic Track
            </dt>
            <dd className="mt-1 text-sm font-medium text-ink">
              IIIT Pune · B.Tech ECE (2025–2029)
            </dd>
          </div>
        </dl>
      </div>
    </MotionReveal>
  );
}
