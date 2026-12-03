import type { Achievement, Competition, Project } from "@/lib/schemas";

export function getPublicProjects(projects: readonly Project[]): Project[] {
  return projects
    .filter((project) => project.publicationStatus === "verified")
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id));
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
    .sort((a, b) => {
      const dateCompare = (b.date ?? "").localeCompare(a.date ?? "");
      return dateCompare !== 0 ? dateCompare : a.id.localeCompare(b.id);
    });
}

export interface CompletedAchievementItem {
  id: string;
  sourceKind: "competition" | "achievement";
  title: string;
  result: string;
  provenanceNote: string;
  verifiedPublicly: boolean;
}

export function getCompletedAchievements(
  competitions: readonly Competition[],
  achievements: readonly Achievement[] = []
): CompletedAchievementItem[] {
  const fromCompetitions: CompletedAchievementItem[] = getPublicCompetitions(
    competitions
  )
    .filter(
      (entry) =>
        (entry.participationStatus === "finalist" ||
          entry.participationStatus === "shortlisted") &&
        Boolean(entry.resultOrPlacement)
    )
    .map((entry) => ({
      id: entry.id,
      sourceKind: "competition",
      title: entry.eventName ?? entry.id,
      result: entry.resultOrPlacement ?? entry.participationStatus,
      provenanceNote: entry.provenance.sourceNote,
      verifiedPublicly: entry.provenance.verifiedPublicly,
    }));

  const fromAchievements: CompletedAchievementItem[] = achievements.map(
    (ach) => ({
      id: ach.id,
      sourceKind: "achievement",
      title: ach.title,
      result: ach.description,
      provenanceNote: ach.issuerOrContext,
      verifiedPublicly: Boolean(ach.proofUrl),
    })
  );

  return [...fromCompetitions, ...fromAchievements];
}
