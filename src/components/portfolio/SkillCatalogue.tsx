import { MotionReveal } from "@/components/editorial/MotionReveal";
import type { Skill, SkillCategory } from "@/lib/schemas";

interface SkillCatalogueProps {
  skills: readonly Skill[];
}

const CATEGORY_ORDER: readonly { key: SkillCategory; label: string }[] = [
  { key: "programming-languages", label: "Programming Languages" },
  { key: "core-cs", label: "Core Computer Science" },
  { key: "frontend", label: "Frontend" },
  { key: "backend", label: "Backend" },
  { key: "database", label: "Database" },
  { key: "development-tools", label: "Development Tools" },
  { key: "deployment", label: "Deployment" },
];

export function SkillCatalogue({ skills }: SkillCatalogueProps) {
  return (
    <MotionReveal>
      <div className="divide-y divide-hairline border border-hairline bg-surface">
        {CATEGORY_ORDER.map((category) => {
          const items = skills.filter((s) => s.category === category.key);
          if (items.length === 0) return null;

          return (
            <div
              key={category.key}
              className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-12 sm:items-center sm:px-6"
            >
              <div className="sm:col-span-4">
                <h3 className="tabular-telemetry text-xs font-semibold tracking-widest text-ink-muted uppercase">
                  {category.label}
                </h3>
              </div>
              <ul className="flex flex-wrap gap-2 sm:col-span-8">
                {items.map((skill) => {
                  const hasEvidence = skill.evidenceProjectIds.length > 0;
                  return (
                    <li
                      key={skill.id}
                      className={`inline-flex items-center gap-2 border px-3 py-1.5 text-sm font-medium ${
                        hasEvidence
                          ? "border-accent/40 bg-accent-soft/45 text-ink"
                          : "border-hairline bg-subtle/50 text-ink"
                      }`}
                    >
                      <span>{skill.name}</span>
                      {hasEvidence ? (
                        <span
                          title="Applied in SIH Team Catalyst"
                          className="tabular-telemetry text-[10px] tracking-wider text-accent uppercase"
                        >
                          SIH
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </MotionReveal>
  );
}
