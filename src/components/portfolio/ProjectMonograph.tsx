import Link from "next/link";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { MotionReveal } from "@/components/editorial/MotionReveal";
import { SocialLink } from "@/components/editorial/SocialLink";
import type { Project } from "@/lib/schemas";
import { ProjectArchitectureDiagram } from "./ProjectArchitectureDiagram";

interface ProjectMonographProps {
  project: Project;
  showCaseStudyLink?: boolean;
}

export function ProjectMonograph({
  project,
  showCaseStudyLink = true,
}: ProjectMonographProps) {
  return (
    <MotionReveal>
      <article className="border border-hairline bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-hairline pb-5">
          <MetaLabel tone="accent" bordered>
            {project.ownership === "team"
              ? `Team Project · ${project.teamProjectName ?? "Collaborative"}`
              : "Project Record"}
          </MetaLabel>
          {project.relatedAchievementLabel ? (
            <MetaLabel tone="live" bordered>
              {project.relatedAchievementLabel}
            </MetaLabel>
          ) : null}
          <MetaLabel bordered>Verified Public Record</MetaLabel>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <EditorialHeading as="h3" className="text-2xl sm:text-3xl">
              {project.title}
            </EditorialHeading>
            {project.teamProjectName ? (
              <p className="mt-1.5 tabular-telemetry text-xs tracking-wider text-ink-muted uppercase">
                Group Identifier: {project.teamProjectName}
              </p>
            ) : null}

            <p className="mt-4 text-base leading-relaxed text-ink-secondary">
              {project.tagline}
            </p>

            {project.myContributions.length > 0 ? (
              <div className="mt-6 border-t border-hairline pt-5">
                <p className="tabular-telemetry text-xs font-medium tracking-widest text-ink-muted uppercase">
                  My Documented Contributions ({project.ownership === "team" ? "Team Project" : "Individual"})
                </p>
                <ul className="mt-3 space-y-2">
                  {project.myContributions.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-ink"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 bg-accent-signal"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {project.techStackLabels.length > 0 ? (
              <div className="mt-6 border-t border-hairline pt-5">
                <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
                  Technology Stack
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.techStackLabels.map((tech) => (
                    <li
                      key={tech}
                      className="border border-hairline bg-subtle px-3 py-1 tabular-telemetry text-xs text-ink"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-hairline pt-6">
              {showCaseStudyLink ? (
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex min-h-[44px] items-center justify-center border border-accent bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:border-accent-hover hover:bg-accent-hover"
                >
                  Read Case Study →
                </Link>
              ) : null}
              {project.links.liveDemoUrl ? (
                <SocialLink
                  href={project.links.liveDemoUrl}
                  label="Live Demonstration"
                  variant="pill"
                />
              ) : null}
              {project.links.repositoryUrl ? (
                <SocialLink
                  href={project.links.repositoryUrl}
                  label="Team Repository"
                  variant="pill"
                />
              ) : null}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <ProjectArchitectureDiagram
              projectTitle={project.title}
              techLabels={project.techStackLabels}
            />
            <dl className="grid grid-cols-1 gap-3 border border-hairline bg-subtle/45 p-4 sm:grid-cols-2">
              <div>
                <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
                  Ownership Model
                </dt>
                <dd className="mt-1 text-xs font-semibold text-ink">
                  {project.ownership === "team"
                    ? `Collaborative Team (${project.teamProjectName ?? "Team"})`
                    : "Individual Build"}
                </dd>
              </div>
              <div>
                <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
                  Documented Role
                </dt>
                <dd className="mt-1 text-xs font-semibold text-ink">
                  {project.role}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </article>
    </MotionReveal>
  );
}
