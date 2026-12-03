import type { ReactNode } from "react";
import { SectionIndex } from "./SectionIndex";

interface FolioSectionProps {
  id?: string;
  folioNumber: string;
  label: string;
  title: string;
  headingId: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function FolioSection({
  id,
  folioNumber,
  label,
  title,
  headingId,
  description,
  children,
  className = "",
}: FolioSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`border-b border-hairline py-14 sm:py-18 lg:py-22 ${className}`}
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-3">
          <SectionIndex
            folioNumber={folioNumber}
            label={label}
            title={title}
            headingId={headingId}
            description={description}
          />
        </div>
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}
