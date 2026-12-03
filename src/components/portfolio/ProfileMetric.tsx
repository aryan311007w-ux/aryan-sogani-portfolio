import { MetaLabel } from "@/components/editorial/MetaLabel";
import { SocialLink } from "@/components/editorial/SocialLink";
import type { HistoricalMetricValue } from "@/lib/schemas";

interface ProfileMetricProps {
  platformName: string;
  handle: string;
  profileUrl: string;
  badgeText: string;
  badgeTone?: "baseline" | "default";
  metrics: readonly HistoricalMetricValue[];
  footnote: string;
}

export function ProfileMetric({
  platformName,
  handle,
  profileUrl,
  badgeText,
  badgeTone = "baseline",
  metrics,
  footnote,
}: ProfileMetricProps) {
  return (
    <article className="flex flex-col justify-between border border-hairline bg-surface p-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-hairline pb-3">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-ink">
              {platformName}
            </h3>
            <p className="tabular-telemetry mt-0.5 text-xs text-ink-muted">
              @{handle}
            </p>
          </div>
          <MetaLabel tone={badgeTone} bordered>
            {badgeText}
          </MetaLabel>
        </div>

        <dl className="mt-4 space-y-3">
          {metrics.map((metric) => (
            <div key={metric.label} className="flex items-baseline justify-between gap-3">
              <dt className="text-xs text-ink-secondary">{metric.label}</dt>
              <dd className="tabular-telemetry text-2xl font-semibold text-ink">
                {metric.displayValue}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-5 border-t border-hairline pt-3.5">
        <p className="mb-3 text-xs leading-relaxed text-ink-muted">{footnote}</p>
        <SocialLink
          href={profileUrl}
          label={`View ${platformName} Profile`}
          variant="inline"
        />
      </div>
    </article>
  );
}
