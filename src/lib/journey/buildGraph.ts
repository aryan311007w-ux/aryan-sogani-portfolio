import {
  JourneyGraphSchema,
  type JourneyAccessibleNode,
  type JourneyEdge,
  type JourneyGraph,
  type JourneyNode,
  type PortfolioDataset,
} from "@/lib/schemas";

export class JourneyGraphValidationError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(`Journey graph validation failed:\n - ${issues.join("\n - ")}`);
    this.name = "JourneyGraphValidationError";
    this.issues = issues;
  }
}

const DOMAIN_SWIMLANE: Record<JourneyNode["domain"], number> = {
  milestone: 0,
  algorithms: 1,
  frontend: 2,
  systems: 3,
  fullstack: 4,
};

function mapSkillCategoryToNodeDomain(
  journeyDomain: "systems" | "frontend" | "algorithms" | "fullstack"
): JourneyNode["domain"] {
  return journeyDomain;
}

function mapProjectCategoryToNodeDomain(
  category:
    | "systems"
    | "full-stack"
    | "frontend-3d"
    | "developer-tools"
    | "ai-ml"
    | "research"
): JourneyNode["domain"] {
  switch (category) {
    case "frontend-3d":
      return "frontend";
    case "systems":
    case "developer-tools":
      return "systems";
    case "full-stack":
    case "ai-ml":
    case "research":
    default:
      return "fullstack";
  }
}

export function buildPublicJourneyGraph(dataset: PortfolioDataset): JourneyGraph {
  const issues: string[] = [];

  // 1. Validate unique node identifiers across ALL dataset collections (including drafts/pending/artifacts).
  const allKnownNodeIds = new Set<string>();
  const registerNodeId = (id: string, context: string) => {
    if (allKnownNodeIds.has(id)) {
      issues.push(`Duplicate node identifier "${id}" (${context}).`);
      return;
    }
    allKnownNodeIds.add(id);
  };

  for (const edu of dataset.education) registerNodeId(edu.id, "education");
  for (const skill of dataset.skills) registerNodeId(skill.id, "skills");
  for (const project of dataset.projects) registerNodeId(project.id, "projects");
  for (const comp of dataset.competitions) {
    registerNodeId(comp.id, "competitions");
    if (comp.associatedProjectMeta) {
      registerNodeId(
        comp.associatedProjectMeta.id,
        `competitions.${comp.id}.associatedProjectMeta`
      );
    }
  }
  for (const exp of dataset.experience) registerNodeId(exp.id, "experience");
  for (const ach of dataset.achievements) registerNodeId(ach.id, "achievements");
  for (const cert of dataset.certifications) {
    registerNodeId(cert.id, "certifications");
  }

  const skillIds = new Set(dataset.skills.map((s) => s.id));
  const projectById = new Map(dataset.projects.map((p) => [p.id, p]));
  const competitionById = new Map(dataset.competitions.map((c) => [c.id, c]));

  // 2. Validate referential integrity before constructing public graph.
  for (const edu of dataset.education) {
    for (const skillId of edu.linkedSkillIds) {
      if (!skillIds.has(skillId)) {
        issues.push(
          `Missing skill reference "${skillId}" in education "${edu.id}".`
        );
      }
    }
  }

  for (const project of dataset.projects) {
    for (const skillId of project.skillIds) {
      if (!skillIds.has(skillId)) {
        issues.push(
          `Missing skill reference "${skillId}" in project "${project.id}".`
        );
      }
    }
    if (project.competitionId && !competitionById.has(project.competitionId)) {
      issues.push(
        `Missing competition reference "${project.competitionId}" in project "${project.id}".`
      );
    }
  }

  for (const comp of dataset.competitions) {
    for (const skillId of comp.skillIds) {
      if (!skillIds.has(skillId)) {
        issues.push(
          `Missing skill reference "${skillId}" in competition "${comp.id}".`
        );
      }
    }
    if (comp.linkedProjectId && !projectById.has(comp.linkedProjectId)) {
      issues.push(
        `Missing project reference "${comp.linkedProjectId}" in competition "${comp.id}".`
      );
    }
  }

  const seenManualEdgeIds = new Set<string>();
  for (const edge of dataset.journeyEdges) {
    if (seenManualEdgeIds.has(edge.id)) {
      issues.push(`Duplicate edge identifier "${edge.id}".`);
    }
    seenManualEdgeIds.add(edge.id);

    if (!allKnownNodeIds.has(edge.sourceId)) {
      issues.push(
        `Missing source node reference "${edge.sourceId}" in edge "${edge.id}".`
      );
    }
    if (!allKnownNodeIds.has(edge.targetId)) {
      issues.push(
        `Missing target node reference "${edge.targetId}" in edge "${edge.id}".`
      );
    }
  }

  if (issues.length > 0) {
    throw new JourneyGraphValidationError(issues);
  }

  // 3. Build public-only nodes (strictly excluding draft projects and draft/pending competitions).
  const nodes: JourneyNode[] = [];
  const publicNodeIds = new Set<string>();

  for (const edu of dataset.education) {
    publicNodeIds.add(edu.id);
    nodes.push({
      id: edu.id,
      type: "education",
      label: edu.shortName ?? edu.institution,
      subtitle: `${edu.degree} (${edu.startDate}–${edu.endDate})`,
      domain: "milestone",
      swimlaneIndex: DOMAIN_SWIMLANE.milestone,
      columnIndex: 0,
      publicationStatus: "verified",
      provenance: edu.provenance,
      accessibilitySummary: `${edu.institution} — ${edu.degree} (${edu.startDate} to ${edu.endDate})`,
    });
  }

  for (const skill of dataset.skills) {
    const domain = mapSkillCategoryToNodeDomain(skill.journeyDomain);
    publicNodeIds.add(skill.id);
    nodes.push({
      id: skill.id,
      type: "skill",
      label: skill.name,
      subtitle: skill.category,
      domain,
      swimlaneIndex: DOMAIN_SWIMLANE[domain],
      columnIndex: 1,
      publicationStatus: "verified",
      accessibilitySummary: `Skill: ${skill.name} (${skill.category})`,
    });
  }

  let excludedDraftOrPendingCount = 0;

  for (const project of dataset.projects) {
    if (project.publicationStatus !== "verified") {
      excludedDraftOrPendingCount += 1;
      continue;
    }

    const domain = mapProjectCategoryToNodeDomain(project.category);
    publicNodeIds.add(project.id);
    nodes.push({
      id: project.id,
      type: "project",
      label: project.teamProjectName
        ? `${project.teamProjectName} — ${project.title}`
        : project.title,
      subtitle:
        project.ownership === "team" ? "Team Project" : "Individual Project",
      domain,
      swimlaneIndex: DOMAIN_SWIMLANE[domain],
      columnIndex: 2,
      publicationStatus: "verified",
      provenance: project.provenance,
      href: `/projects/${project.slug}`,
      accessibilitySummary: `${project.ownership === "team" ? "Team" : "Project"}: ${project.title}. ${project.tagline}`,
    });
  }

  for (const comp of dataset.competitions) {
    if (
      comp.publicationStatus !== "verified" ||
      comp.eventIdentityVisibility !== "public"
    ) {
      excludedDraftOrPendingCount += 1;
      continue;
    }

    const domain: JourneyNode["domain"] =
      comp.type === "coding-competition" || comp.type === "algorithmic-contest"
        ? "algorithms"
        : "milestone";

    publicNodeIds.add(comp.id);
    nodes.push({
      id: comp.id,
      type: "competition",
      label: comp.eventName ?? comp.id,
      subtitle: comp.resultOrPlacement ?? comp.participationStatus,
      domain,
      swimlaneIndex: DOMAIN_SWIMLANE[domain],
      columnIndex: 3,
      publicationStatus: "verified",
      provenance: comp.provenance,
      href: comp.eventUrl ?? comp.demoUrl,
      accessibilitySummary: `${comp.categoryLabel}: ${comp.eventName} (${comp.participationStatus}). ${comp.summary}`,
    });

    if (comp.associatedProjectMeta) {
      const artifact = comp.associatedProjectMeta;
      publicNodeIds.add(artifact.id);
      nodes.push({
        id: artifact.id,
        type: "project",
        label: artifact.title,
        subtitle: `Built for ${comp.eventName ?? comp.id}`,
        domain: "fullstack",
        swimlaneIndex: DOMAIN_SWIMLANE.fullstack,
        columnIndex: 2,
        publicationStatus: "verified",
        provenance: comp.provenance,
        href: artifact.demoUrl,
        accessibilitySummary: `Project artifact: ${artifact.title} associated with ${comp.eventName}. ${artifact.summary}`,
      });
    }
  }

  for (const exp of dataset.experience) {
    publicNodeIds.add(exp.id);
    nodes.push({
      id: exp.id,
      type: "experience",
      label: `${exp.role} @ ${exp.organization}`,
      subtitle: `${exp.startDate}–${exp.endDate}`,
      domain: "milestone",
      swimlaneIndex: DOMAIN_SWIMLANE.milestone,
      columnIndex: 3,
      publicationStatus: "verified",
      accessibilitySummary: `Experience: ${exp.role} at ${exp.organization}`,
    });
  }

  for (const ach of dataset.achievements) {
    publicNodeIds.add(ach.id);
    nodes.push({
      id: ach.id,
      type: "achievement",
      label: ach.title,
      subtitle: ach.issuerOrContext,
      domain: "milestone",
      swimlaneIndex: DOMAIN_SWIMLANE.milestone,
      columnIndex: 3,
      publicationStatus: "verified",
      accessibilitySummary: `Achievement: ${ach.title} (${ach.issuerOrContext})`,
    });
  }

  for (const cert of dataset.certifications) {
    publicNodeIds.add(cert.id);
    nodes.push({
      id: cert.id,
      type: "certification",
      label: cert.name,
      subtitle: cert.issuer,
      domain: "milestone",
      swimlaneIndex: DOMAIN_SWIMLANE.milestone,
      columnIndex: 3,
      publicationStatus: "verified",
      href: cert.verificationUrl,
      accessibilitySummary: `Certification: ${cert.name} issued by ${cert.issuer}`,
    });
  }

  // 4. Derive evidence-backed edges deterministically for public nodes only.
  const edgeMap = new Map<string, JourneyEdge>();
  const addEdge = (edge: JourneyEdge) => {
    if (!publicNodeIds.has(edge.sourceId) || !publicNodeIds.has(edge.targetId)) {
      return;
    }
    if (edgeMap.has(edge.id)) {
      throw new JourneyGraphValidationError([
        `Duplicate derived edge identifier "${edge.id}".`,
      ]);
    }
    edgeMap.set(edge.id, edge);
  };

  for (const edu of dataset.education) {
    for (const skillId of edu.linkedSkillIds) {
      addEdge({
        id: `edge-${edu.id}-to-${skillId}`,
        sourceId: edu.id,
        targetId: skillId,
        relation: "ASSOCIATED_WITH",
        annotation: "Supported by relevant coursework",
      });
    }
  }

  for (const project of dataset.projects) {
    if (project.publicationStatus !== "verified") continue;

    for (const skillId of project.skillIds) {
      addEdge({
        id: `edge-${project.id}-uses-${skillId}`,
        sourceId: project.id,
        targetId: skillId,
        relation: "USES",
      });
    }

    if (project.competitionId) {
      addEdge({
        id: `edge-${project.id}-assoc-${project.competitionId}`,
        sourceId: project.id,
        targetId: project.competitionId,
        relation: "ASSOCIATED_WITH",
        annotation: project.relatedAchievementLabel,
      });
    }
  }

  for (const comp of dataset.competitions) {
    if (
      comp.publicationStatus !== "verified" ||
      comp.eventIdentityVisibility !== "public"
    ) {
      continue;
    }

    if (comp.associatedProjectMeta) {
      addEdge({
        id: `edge-${comp.id}-assoc-${comp.associatedProjectMeta.id}`,
        sourceId: comp.id,
        targetId: comp.associatedProjectMeta.id,
        relation: "ASSOCIATED_WITH",
        annotation: comp.associatedProjectMeta.summary,
      });
    }

    for (const skillId of comp.skillIds) {
      if (
        comp.linkedProjectId &&
        edgeMap.has(`edge-${comp.linkedProjectId}-uses-${skillId}`)
      ) {
        continue;
      }
      addEdge({
        id: `edge-${comp.id}-validates-${skillId}`,
        sourceId: comp.id,
        targetId: skillId,
        relation: "VALIDATED_BY",
      });
    }
  }

  for (const edge of dataset.journeyEdges) {
    addEdge(edge);
  }

  // 5. Sort nodes & edges deterministically.
  const sortedNodes = nodes.slice().sort((a, b) => a.id.localeCompare(b.id));
  const sortedEdges = Array.from(edgeMap.values()).sort((a, b) =>
    a.id.localeCompare(b.id)
  );

  const nodeById = new Map(sortedNodes.map((n) => [n.id, n]));

  const accessibleIndex: JourneyAccessibleNode[] = sortedNodes.map((node) => {
    const connections: JourneyAccessibleNode["connections"] = [];
    for (const edge of sortedEdges) {
      if (edge.sourceId === node.id) {
        const peer = nodeById.get(edge.targetId);
        if (peer) {
          connections.push({
            edgeId: edge.id,
            relation: edge.relation,
            direction: "outgoing",
            peerId: peer.id,
            peerLabel: peer.label,
            peerType: peer.type,
          });
        }
      } else if (edge.targetId === node.id) {
        const peer = nodeById.get(edge.sourceId);
        if (peer) {
          connections.push({
            edgeId: edge.id,
            relation: edge.relation,
            direction: "incoming",
            peerId: peer.id,
            peerLabel: peer.label,
            peerType: peer.type,
          });
        }
      }
    }

    return {
      id: node.id,
      label: node.label,
      type: node.type,
      accessibilitySummary: node.accessibilitySummary,
      connections,
    };
  });

  return JourneyGraphSchema.parse({
    nodes: sortedNodes,
    edges: sortedEdges,
    accessibleIndex,
    summary: {
      totalNodes: sortedNodes.length,
      totalEdges: sortedEdges.length,
      excludedDraftOrPendingCount,
    },
  });
}
