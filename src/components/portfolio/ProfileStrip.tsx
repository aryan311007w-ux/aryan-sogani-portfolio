import type { EducationEntry } from "@/lib/schemas";

interface ProfileStripProps {
  education: EducationEntry;
  location: string;
}

export function ProfileStrip({ education, location }: ProfileStripProps) {
  const metadataCells = [
    {
      label: "Institution",
      value: education.shortName ?? education.institution,
      spanFullMobile: false,
    },
    {
      label: "Program",
      value: "B.Tech ECE",
      spanFullMobile: false,
    },
    {
      label: "Cohort",
      value: `${education.startDate}–${education.endDate}`,
      spanFullMobile: false,
    },
    {
      label: "CGPA",
      value: education.gpa ?? "—",
      spanFullMobile: false,
    },
    {
      label: "Location",
      value: location,
      spanFullMobile: true,
    },
  ];

  return (
    <section
      aria-label="Academic and location summary"
      className="border-t border-b border-hairline bg-subtle/45"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <dl className="grid grid-cols-2 divide-y divide-hairline sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
          {metadataCells.map((cell) => (
            <div
              key={cell.label}
              className={`px-0 py-4 lg:px-5 lg:first:pl-0 ${
                cell.spanFullMobile ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <dt className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
                {cell.label}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">
                {cell.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
