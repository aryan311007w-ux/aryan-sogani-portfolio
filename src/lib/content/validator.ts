import {
  buildPublicJourneyGraph,
  JourneyGraphValidationError,
} from "@/lib/journey/buildGraph";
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
    historicalBaselines: number;
    journeyNodes: number;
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
        historicalBaselines: 0,
        journeyNodes: 0,
        journeyEdges: 0,
      },
    };
  }

  const dataset: PortfolioDataset = parsed.data;
  const skillIds = new Set(dataset.skills.map((s) => s.id));
  const projectById = new Map(dataset.projects.map((p) => [p.id, p]));
  const competitionById = new Map(dataset.competitions.map((c) => [c.id, c]));

  // Enforce unique IDs and slugs.
  const seenSkillIds = new Set<string>();
  for (const skill of dataset.skills) {
    if (seenSkillIds.has(skill.id)) {
      issues.push({
        path: `skills.${skill.id}`,
        message: `Duplicate skill id "${skill.id}".`,
      });
    }
    seenSkillIds.add(skill.id);

    for (const projId of skill.evidenceProjectIds) {
      if (!projectById.has(projId)) {
        issues.push({
          path: `skills.${skill.id}.evidenceProjectIds`,
          message: `Unknown evidenceProjectId "${projId}".`,
        });
      }
    }
    for (const compId of skill.evidenceCompetitionIds) {
      if (!competitionById.has(compId)) {
        issues.push({
          path: `skills.${skill.id}.evidenceCompetitionIds`,
          message: `Unknown evidenceCompetitionId "${compId}".`,
        });
      }
    }
  }

  const seenProjectIds = new Set<string>();
  const seenProjectSlugs = new Set<string>();
  for (const project of dataset.projects) {
    if (seenProjectIds.has(project.id)) {
      issues.push({
        path: `projects.${project.id}`,
        message: `Duplicate project id "${project.id}".`,
      });
    }
    seenProjectIds.add(project.id);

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

  const seenCompetitionIds = new Set<string>();
  for (const comp of dataset.competitions) {
    if (seenCompetitionIds.has(comp.id)) {
      issues.push({
        path: `competitions.${comp.id}`,
        message: `Duplicate competition id "${comp.id}".`,
      });
    }
    seenCompetitionIds.add(comp.id);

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

  // Verify Journey Graph determinism, unique IDs, and dangling edge safety.
  let journeyNodes = 0;
  let journeyEdges = 0;
  try {
    const graph = buildPublicJourneyGraph(dataset);
    journeyNodes = graph.summary.totalNodes;
    journeyEdges = graph.summary.totalEdges;
  } catch (error) {
    if (error instanceof JourneyGraphValidationError) {
      for (const msg of error.issues) {
        issues.push({
          path: "journeyGraph",
          message: msg,
        });
      }
    } else {
      throw error;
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
      historicalBaselines: dataset.historicalBaselines.length,
      journeyNodes,
      journeyEdges,
    },
  };
}
