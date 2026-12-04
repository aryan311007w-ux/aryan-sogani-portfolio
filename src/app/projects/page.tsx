import type { Metadata } from "next";
import Link from "next/link";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { ProjectMonograph } from "@/components/portfolio/ProjectMonograph";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import { getPublicProjects } from "@/lib/content/selectors";

export const metadata: Metadata = {
  title: "Selected Work",
  description:
    "Verified public engineering projects and case study monographs by Aryan Sogani.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    title: "Selected Work | Aryan Sogani",
    description:
      "Verified engineering projects, team contributions, and technical monographs by Aryan Sogani.",
    url: "/projects",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "ARYAN SOGANI // PORTFOLIO — Selected Work",
      },
    ],
  },
};

export default function ProjectsPage() {
  const publicProjects = getPublicProjects(PORTFOLIO_DATASET.projects);

  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16"
    >
      <div className="border-b border-hairline pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <MetaLabel tone="accent" bordered>
            Archive // Selected Work ({publicProjects.length} Verified)
          </MetaLabel>
          <Link
            href="/"
            className="tabular-telemetry inline-flex min-h-[44px] items-center text-xs font-medium tracking-wider text-ink-secondary uppercase underline underline-offset-4 hover:text-accent"
          >
            ← Back to Home
          </Link>
        </div>

        <EditorialHeading as="h1" className="mt-5">
          Engineering{" "}
          <span className="font-serif font-normal italic">
            Projects &amp; Case Studies
          </span>
        </EditorialHeading>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
          Publicly verified engineering projects with live links, repository
          references, and transparent attribution separating team scope from
          documented individual contributions.
        </p>
      </div>

      <section aria-label="Verified projects list" className="mt-10 space-y-8">
        {publicProjects.map((project) => (
          <ProjectMonograph key={project.id} project={project} />
        ))}
      </section>

      <aside className="mt-10 border border-hairline bg-subtle/50 p-5">
        <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
          Editorial Publication Standard
        </p>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">
          Only projects with verified links and confirmed scope are published
          here. Additional in-progress builds remain gated in draft status until
          their repositories and live deployments are verified.
        </p>
      </aside>
    </main>
  );
}
