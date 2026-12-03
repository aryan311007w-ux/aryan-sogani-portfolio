import type { Competition, Project } from "@/lib/schemas";

export function getPublicProjects(projects: readonly Project[]): Project[] {
  return projects
    .filter((project) => project.publicationStatus === "verified")
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getPublicProjectBySlug(
  projects: readonly Project[],
  slug: string
): Project | undefined {
  return getPublicProjects(projects).find((project) => project.slug === slug);
}

export function getPublicCompetitions(
  competitions: readonly Competition[]
): Competition[] {
  return competitions
    .filter(
      (entry) =>
        entry.publicationStatus === "verified" &&
        entry.eventIdentityVisibility === "public"
    )
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));
}
