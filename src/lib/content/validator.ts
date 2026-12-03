import {
  PortfolioDatasetSchema,
  type PortfolioDataset,
} from "@/lib/schemas";

export interface ContentValidationIssue {
  path: string;
  message: string;
}

export interface ContentValidationResult {
  valid: boolean;
  issues: ContentValidationIssue[];
  summary: {
    verifiedProjects: number;
    draftProjects: number;
    verifiedCompetitions: number;
    pendingOrDraftCompetitions: number;
    skills: number;
    journeyEdges: number;
  };
}

export function validatePortfolioDataset(
  input: unknown
): ContentValidationResult {
  const parsed = PortfolioDatasetSchema.safeParse(input);
  const issues: ContentValidationIssue[] = [];

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      issues.push({
        path: issue.path.join(".") || "root",
        message: issue.message,
      });
    }
    return {
      valid: false,
      issues,
      summary: {
        verifiedProjects: 0,
        draftProjects: 0,
        verifiedCompetitions: 0,
        pendingOrDraftCompetitions: 0,
        skills: 0,
        journeyEdges: 0,
      },
    };
  }

  const dataset: PortfolioDataset = parsed.data;
  const skillIds = new Set(dataset.skills.map((s) => s.id));
  const projectById = new Map(dataset.projects.map((p) => [p.id, p]));
  const competitionById = new Map(dataset.competitions.map((c) => [c.id, c]));

  const allNodeIds = new Set<string>([
    ...dataset.skills.map((s) => s.id),
    ...dataset.projects.map((p) => p.id),
    ...dataset.competitions.map((c) => c.id),
    ...dataset.experience.map((e) => e.id),
    ...dataset.education.map((e) => e.id),
    ...dataset.achievements.map((a) => a.id),
    ...dataset.certifications.map((c) => c.id),
  ]);

  const seenProjectSlugs = new Set<string>();
  for (const project of dataset.projects) {
    if (seenProjectSlugs.has(project.slug)) {
      issues.push({
        path: `projects.${project.id}.slug`,
        message: `Duplicate project slug "${project.slug}".`,
      });
    }
    seenProjectSlugs.add(project.slug);

    for (const skillId of project.skillIds) {
      if (!skillIds.has(skillId)) {
        issues.push({
          path: `projects.${project.id}.skillIds`,
          message: `Unknown skillId "${skillId}".`,
        });
      }
    }

    if (project.competitionId && !competitionById.has(project.competitionId)) {
      issues.push({
        path: `projects.${project.id}.competitionId`,
        message: `Unknown competitionId "${project.competitionId}".`,
      });
    }
  }

  for (const comp of dataset.competitions) {
    for (const skillId of comp.skillIds) {
      if (!skillIds.has(skillId)) {
        issues.push({
          path: `competitions.${comp.id}.skillIds`,
          message: `Unknown skillId "${skillId}".`,
        });
      }
    }

    if (comp.linkedProjectId) {
      const linked = projectById.get(comp.linkedProjectId);
      if (!linked) {
        issues.push({
          path: `competitions.${comp.id}.linkedProjectId`,
          message: `Unknown linkedProjectId "${comp.linkedProjectId}".`,
        });
      } else if (
        comp.publicationStatus === "verified" &&
        linked.publicationStatus !== "verified"
      ) {
        issues.push({
          path: `competitions.${comp.id}.linkedProjectId`,
          message: `Verified competition "${comp.id}" cannot publicly reference non-verified project "${linked.id}".`,
        });
      }
    }
  }

  for (const exp of dataset.experience) {
    for (const skillId of exp.skillIds) {
      if (!skillIds.has(skillId)) {
        issues.push({
          path: `experience.${exp.id}.skillIds`,
          message: `Unknown skillId "${skillId}".`,
        });
      }
    }
  }

  for (const edu of dataset.education) {
    for (const skillId of edu.linkedSkillIds) {
      if (!skillIds.has(skillId)) {
        issues.push({
          path: `education.${edu.id}.linkedSkillIds`,
          message: `Unknown skillId "${skillId}".`,
        });
      }
    }
  }

  for (const ach of dataset.achievements) {
    for (const skillId of ach.linkedSkillIds) {
      if (!skillIds.has(skillId)) {
        issues.push({
          path: `achievements.${ach.id}.linkedSkillIds`,
          message: `Unknown skillId "${skillId}".`,
        });
      }
    }
  }

  for (const cert of dataset.certifications) {
    for (const skillId of cert.skillIds) {
      if (!skillIds.has(skillId)) {
        issues.push({
          path: `certifications.${cert.id}.skillIds`,
          message: `Unknown skillId "${skillId}".`,
        });
      }
    }
  }

  for (const edge of dataset.journeyEdges) {
    if (!allNodeIds.has(edge.sourceId)) {
      issues.push({
        path: `journeyEdges.${edge.id}.sourceId`,
        message: `Dangling edge sourceId "${edge.sourceId}".`,
      });
    }
    if (!allNodeIds.has(edge.targetId)) {
      issues.push({
        path: `journeyEdges.${edge.id}.targetId`,
        message: `Dangling edge targetId "${edge.targetId}".`,
      });
    }
  }

  const verifiedProjects = dataset.projects.filter(
    (p) => p.publicationStatus === "verified"
  ).length;
  const verifiedCompetitions = dataset.competitions.filter(
    (c) => c.publicationStatus === "verified"
  ).length;

  return {
    valid: issues.length === 0,
    issues,
    summary: {
      verifiedProjects,
      draftProjects: dataset.projects.length - verifiedProjects,
      verifiedCompetitions,
      pendingOrDraftCompetitions:
        dataset.competitions.length - verifiedCompetitions,
      skills: dataset.skills.length,
      journeyEdges: dataset.journeyEdges.length,
    },
  };
}
