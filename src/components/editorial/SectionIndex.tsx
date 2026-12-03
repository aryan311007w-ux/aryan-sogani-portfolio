import { EditorialHeading } from "./EditorialHeading";
import { MetaLabel } from "./MetaLabel";

interface SectionIndexProps {
  folioNumber: string;
  label: string;
  title: string;
  headingId: string;
  description?: string;
}

export function SectionIndex({
  folioNumber,
  label,
  title,
  headingId,
  description,
}: SectionIndexProps) {
  return (
    <div className="lg:sticky lg:top-24">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="inline-block h-1.5 w-1.5 bg-accent-signal"
        />
        <MetaLabel>
          {folioNumber} {"//"} {label}
        </MetaLabel>
      </div>
      <EditorialHeading as="h2" id={headingId} className="mt-3">
        {title}
      </EditorialHeading>
      {description ? (
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          {description}
        </p>
      ) : null}
    </div>
  );
}
