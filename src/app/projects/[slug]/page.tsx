import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { SocialLink } from "@/components/editorial/SocialLink";
import { ProjectArchitectureDiagram } from "@/components/portfolio/ProjectArchitectureDiagram";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import {
  getPublicCompetitions,
  getPublicProjectBySlug,
  getPublicProjects,
} from "@/lib/content/selectors";
import { getSiteUrl } from "@/lib/site-url";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublicProjects(PORTFOLIO_DATASET.projects).map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getPublicProjectBySlug(PORTFOLIO_DATASET.projects, slug);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: project.teamProjectName
      ? `${project.title} (${project.teamProjectName})`
      : project.title,
    description: project.tagline,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      title: `${project.title} | Aryan Sogani`,
      description: project.tagline,
      url: `/projects/${project.slug}`,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${project.title} — Aryan Sogani`,
        },
      ],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getPublicProjectBySlug(PORTFOLIO_DATASET.projects, slug);

  if (!project) {
    notFound();
  }

  const relatedCompetition = project.competitionId
    ? getPublicCompetitions(PORTFOLIO_DATASET.competitions).find(
        (c) => c.id === project.competitionId
      )
    : undefined;

  const projectSkills = PORTFOLIO_DATASET.skills.filter((skill) =>
    project.skillIds.includes(skill.id)
  );

  const siteUrl = getSiteUrl();
  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.tagline,
    url: `${siteUrl}/projects/${project.slug}`,
    codeRepository: project.links.repositoryUrl,
    programmingLanguage: project.techStackLabels,
    author: {
      "@type": "Person",
      name: PORTFOLIO_DATASET.profile.fullName,
    },
  };

  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-4">
        <Link
          href="/projects"
          className="tabular-telemetry inline-flex min-h-[44px] items-center text-xs font-medium tracking-wider text-accent uppercase underline underline-offset-4 hover:text-accent-hover"
        >
          ← Back to Projects
        </Link>
        <span aria-hidden="true" className="tabular-telemetry text-xs text-ink-muted">
          /
        </span>
        <Link
          href="/"
          className="tabular-telemetry inline-flex min-h-[44px] items-center text-xs font-medium tracking-wider text-ink-secondary uppercase hover:text-ink"
        >
          Home
        </Link>
      </nav>

      {/* 1. Project Introduction */}
      <header className="border-b border-hairline pb-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <MetaLabel tone="accent" bordered>
            {project.ownership === "team"
              ? `Team Project · ${project.teamProjectName ?? "Collaborative"}`
              : "Project Case Study"}
          </MetaLabel>
          {project.relatedAchievementLabel ? (
            <MetaLabel tone="live" bordered>
              {project.relatedAchievementLabel}
            </MetaLabel>
          ) : null}
          <MetaLabel bordered>Verified Record</MetaLabel>
        </div>

        <EditorialHeading as="h1" className="mt-5 max-w-4xl">
          {project.title}
        </EditorialHeading>

        {project.teamProjectName ? (
          <p className="mt-2 tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
            Team Identifier: {project.teamProjectName} · Role: {project.role}
          </p>
        ) : null}

        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-secondary">
          {project.tagline}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {project.links.liveDemoUrl ? (
            <a
              href={project.links.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center border border-accent bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-colors hover:border-accent-hover hover:bg-accent-hover"
            >
              Open Live Demonstration ↗
            </a>
          ) : null}
          {project.links.repositoryUrl ? (
            <SocialLink
              href={project.links.repositoryUrl}
              label="Team GitHub Repository"
              variant="pill"
            />
          ) : null}
        </div>
      </header>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-10 lg:col-span-8">
          {/* 2 & 3. Overview & Documented Solution Scope */}
          <section aria-labelledby="overview-heading" className="border-b border-hairline pb-8">
            <MetaLabel>01 // Overview &amp; Scope</MetaLabel>
            <h2
              id="overview-heading"
              className="mt-2 text-2xl font-semibold tracking-tight text-ink"
            >
              Platform Overview &amp; Solution
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary">
              {project.caseStudy?.solution ?? project.tagline}
            </p>
            {project.caseStudy?.problemStatement ? (
              <div className="mt-5 border-l-2 border-hairline-strong pl-4">
                <h3 className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
                  Problem Context
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {project.caseStudy.problemStatement}
                </p>
              </div>
            ) : null}
          </section>

          {/* 4. My Individual Contributions */}
          {project.myContributions.length > 0 ? (
            <section
              aria-labelledby="contributions-heading"
              className="border-b border-hairline pb-8"
            >
              <MetaLabel tone="accent">02 // Ownership Attribution</MetaLabel>
              <h2
                id="contributions-heading"
                className="mt-2 text-2xl font-semibold tracking-tight text-ink"
              >
                My Individual Contributions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                {project.teamProjectName ?? project.title} is a collaborative team
                platform. Below are my specifically documented engineering
                contributions:
              </p>
              <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.myContributions.map((contribution, index) => (
                  <li
                    key={contribution}
                    className="border border-hairline bg-surface p-4"
                  >
                    <span className="tabular-telemetry block text-[11px] text-accent">
                      CONTRIBUTION 0{index + 1}
                    </span>
                    <span className="mt-1.5 block text-sm font-semibold text-ink">
                      {contribution}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* 6. Engineering Schematic */}
          <section
            aria-labelledby="engineering-details-heading"
            className="border-b border-hairline pb-8"
          >
            <MetaLabel>03 // Engineering Details</MetaLabel>
            <h2
              id="engineering-details-heading"
              className="mt-2 text-2xl font-semibold tracking-tight text-ink"
            >
              System Structure
            </h2>
            <div className="mt-5">
              <ProjectArchitectureDiagram
                projectTitle={project.title}
                techLabels={project.techStackLabels}
              />
            </div>
          </section>

          {/* 7. Related Competition */}
          {relatedCompetition ? (
            <section aria-labelledby="related-competition-heading">
              <MetaLabel>04 // Related Recognition</MetaLabel>
              <h2
                id="related-competition-heading"
                className="mt-2 text-2xl font-semibold tracking-tight text-ink"
              >
                {relatedCompetition.eventName}
              </h2>
              <div className="mt-4 border border-hairline bg-surface p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <MetaLabel tone="accent" bordered>
                    {relatedCompetition.resultOrPlacement ??
                      relatedCompetition.participationStatus}
                  </MetaLabel>
                  <MetaLabel bordered>
                    {relatedCompetition.categoryLabel}
                  </MetaLabel>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  {relatedCompetition.summary}
                </p>
              </div>
            </section>
          ) : null}
        </div>

        {/* Right Monograph Metadata Rail */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-hairline bg-surface p-6">
            <h2 className="tabular-telemetry text-xs font-semibold tracking-widest text-ink-muted uppercase">
              5 // Technology Stack
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.techStackLabels.map((label) => (
                <li
                  key={label}
                  className="border border-hairline bg-subtle px-3 py-1.5 tabular-telemetry text-xs font-medium text-ink"
                >
                  {label}
                </li>
              ))}
            </ul>
            {projectSkills.length > 0 ? (
              <p className="mt-4 border-t border-hairline pt-3 text-xs text-ink-muted">
                Linked schema skills:{" "}
                {projectSkills.map((s) => s.name).join(", ")}.
              </p>
            ) : null}
          </div>

          <div className="border border-hairline bg-surface p-6">
            <h2 className="tabular-telemetry text-xs font-semibold tracking-widest text-ink-muted uppercase">
              Verified Links
            </h2>
            <div className="mt-2">
              {project.links.liveDemoUrl ? (
                <SocialLink
                  href={project.links.liveDemoUrl}
                  label="Live Demonstration"
                  handle="sih-frontend-lake-one.vercel.app"
                  variant="row"
                />
              ) : null}
              {project.links.repositoryUrl ? (
                <SocialLink
                  href={project.links.repositoryUrl}
                  label="Team Repository"
                  handle="raghatatetanu93-bot/sih-team-catalyst"
                  variant="row"
                  className="border-b-0"
                />
              ) : null}
            </div>
          </div>

          <div className="border border-hairline bg-subtle/60 p-5">
            <p className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
              Data Provenance
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              {project.provenance.sourceNote}
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
