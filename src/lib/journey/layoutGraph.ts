import type { JourneyEdge, JourneyGraph, JourneyNode } from "@/lib/schemas";

export interface PositionedJourneyNode {
  node: JourneyNode;
  x: number;
  y: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  anchorLeftX: number;
  anchorRightX: number;
}

export interface RoutedJourneyEdge {
  edge: JourneyEdge;
  pathD: string;
  labelX: number;
  labelY: number;
}

export interface SchematicStageColumn {
  columnIndex: number;
  title: string;
  subtitle: string;
  x: number;
  width: number;
}

export interface SwimlaneBand {
  domain: JourneyNode["domain"];
  label: string;
  y: number;
  height: number;
}

export interface JourneySchematicLayout {
  width: number;
  height: number;
  stages: SchematicStageColumn[];
  swimlaneBands: SwimlaneBand[];
  nodes: PositionedJourneyNode[];
  edges: RoutedJourneyEdge[];
}

const DOMAIN_ORDER: readonly JourneyNode["domain"][] = [
  "algorithms",
  "frontend",
  "systems",
  "fullstack",
];

const DOMAIN_LABELS: Record<JourneyNode["domain"], string> = {
  milestone: "Milestones & Contests",
  algorithms: "Algorithms & CS Core",
  frontend: "Frontend Interface",
  systems: "Backend, Auth & Data",
  fullstack: "Full-Stack & Tooling",
};

function distributeColumnNodes(
  nodes: readonly JourneyNode[],
  x: number,
  nodeWidth: number,
  nodeHeight: number,
  topY: number,
  bottomY: number
): PositionedJourneyNode[] {
  if (nodes.length === 0) return [];
  const availableHeight = bottomY - topY;
  const totalCardsHeight = nodes.length * nodeHeight;
  const gap =
    nodes.length > 1
      ? Math.max(
          14,
          Math.min(48, (availableHeight - totalCardsHeight) / (nodes.length + 1))
        )
      : 0;
  const groupHeight =
    totalCardsHeight + Math.max(0, nodes.length - 1) * gap;
  const startY = topY + Math.max(0, (availableHeight - groupHeight) / 2);

  return nodes.map((node, index) => {
    const y = Math.round(startY + index * (nodeHeight + gap));
    return {
      node,
      x,
      y,
      width: nodeWidth,
      height: nodeHeight,
      centerX: x + nodeWidth / 2,
      centerY: y + nodeHeight / 2,
      anchorLeftX: x,
      anchorRightX: x + nodeWidth,
    };
  });
}

function buildCubicEdgePath(
  source: PositionedJourneyNode,
  target: PositionedJourneyNode
): { pathD: string; labelX: number; labelY: number } {
  const sameColumn = Math.abs(source.x - target.x) < 20;
  if (sameColumn) {
    const x1 = source.anchorRightX;
    const y1 = source.centerY;
    const x2 = target.anchorRightX;
    const y2 = target.centerY;
    const bulgeX = Math.max(x1, x2) + 34;
    return {
      pathD: `M ${x1} ${y1} C ${bulgeX} ${y1}, ${bulgeX} ${y2}, ${x2} ${y2}`,
      labelX: bulgeX - 8,
      labelY: (y1 + y2) / 2,
    };
  }

  const forward = source.centerX <= target.centerX;
  const x1 = forward ? source.anchorRightX : source.anchorLeftX;
  const y1 = source.centerY;
  const x2 = forward ? target.anchorLeftX : target.anchorRightX;
  const y2 = target.centerY;
  const dx = Math.max(36, Math.abs(x2 - x1) * 0.48);
  const cx1 = forward ? x1 + dx : x1 - dx;
  const cx2 = forward ? x2 - dx : x2 + dx;

  return {
    pathD: `M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`,
    labelX: (x1 + x2) / 2,
    labelY: (y1 + y2) / 2,
  };
}

/**
 * Pure deterministic layout engine for the Engineering Journey Schematic.
 * Computed outside React render trees so SSR & client SVG coordinates match identically.
 */
export function computeJourneySchematicLayout(
  graph: JourneyGraph
): JourneySchematicLayout {
  const width = 1040;
  const stages: SchematicStageColumn[] = [
    {
      columnIndex: 0,
      title: "01 // FOUNDATION",
      subtitle: "Education",
      x: 18,
      width: 176,
    },
    {
      columnIndex: 1,
      title: "02 // CAPABILITIES",
      subtitle: "Verified Skills Rack",
      x: 222,
      width: 368,
    },
    {
      columnIndex: 2,
      title: "03 // BUILDS",
      subtitle: "Verified Projects",
      x: 618,
      width: 196,
    },
    {
      columnIndex: 3,
      title: "04 // COMPETITIONS",
      subtitle: "Hackathons & Milestones",
      x: 842,
      width: 180,
    },
  ];

  const col0Nodes = graph.nodes.filter((n) => n.columnIndex === 0);
  const col1Nodes = graph.nodes.filter((n) => n.columnIndex === 1);
  const col2Nodes = graph.nodes.filter((n) => n.columnIndex === 2);
  const col3Nodes = graph.nodes.filter((n) => n.columnIndex >= 3);

  // Layout column 1 (skills) inside domain swimlane racks (2 sub-columns inside 368px width).
  const swimlaneBands: SwimlaneBand[] = [];
  const positionedSkills: PositionedJourneyNode[] = [];

  const rackStartX = 234;
  const skillW = 166;
  const skillH = 34;
  const skillColGap = 12;
  const skillRowGap = 10;
  let cursorY = 76;

  for (const domain of DOMAIN_ORDER) {
    const domainSkills = col1Nodes
      .filter((n) => n.domain === domain)
      .sort((a, b) => a.label.localeCompare(b.label));

    if (domainSkills.length === 0) continue;

    const bandTop = cursorY;
    const headerHeight = 24;
    const rows = Math.ceil(domainSkills.length / 2);
    const bodyHeight = rows * skillH + Math.max(0, rows - 1) * skillRowGap;
    const bandHeight = headerHeight + bodyHeight + 16;

    swimlaneBands.push({
      domain,
      label: DOMAIN_LABELS[domain],
      y: bandTop,
      height: bandHeight,
    });

    domainSkills.forEach((node, idx) => {
      const subCol = idx % 2;
      const subRow = Math.floor(idx / 2);
      const x = rackStartX + subCol * (skillW + skillColGap);
      const y = bandTop + headerHeight + subRow * (skillH + skillRowGap);
      positionedSkills.push({
        node,
        x,
        y,
        width: skillW,
        height: skillH,
        centerX: x + skillW / 2,
        centerY: y + skillH / 2,
        anchorLeftX: x,
        anchorRightX: x + skillW,
      });
    });

    cursorY += bandHeight + 14;
  }

  // Handle any non-domain column 1 fallback nodes if custom fixtures add them
  const placedSkillIds = new Set(positionedSkills.map((p) => p.node.id));
  const remainingCol1 = col1Nodes.filter((n) => !placedSkillIds.has(n.id));
  if (remainingCol1.length > 0) {
    const extraPositioned = distributeColumnNodes(
      remainingCol1,
      rackStartX,
      skillW * 2,
      skillH,
      cursorY,
      cursorY + remainingCol1.length * 46
    );
    positionedSkills.push(...extraPositioned);
    cursorY += remainingCol1.length * 46 + 16;
  }

  const totalHeight = Math.max(660, cursorY + 24);
  const columnTopY = 80;
  const columnBottomY = totalHeight - 30;

  const positionedCol0 = distributeColumnNodes(
    col0Nodes,
    20,
    172,
    68,
    columnTopY,
    columnBottomY
  );
  const positionedCol2 = distributeColumnNodes(
    col2Nodes,
    622,
    188,
    78,
    columnTopY,
    columnBottomY
  );
  const positionedCol3 = distributeColumnNodes(
    col3Nodes,
    846,
    174,
    64,
    columnTopY,
    columnBottomY
  );

  const allPositioned = [
    ...positionedCol0,
    ...positionedSkills,
    ...positionedCol2,
    ...positionedCol3,
  ];
  const byId = new Map(allPositioned.map((p) => [p.node.id, p]));

  const edges: RoutedJourneyEdge[] = [];
  for (const edge of graph.edges) {
    const source = byId.get(edge.sourceId);
    const target = byId.get(edge.targetId);
    if (!source || !target) continue;
    const routed = buildCubicEdgePath(source, target);
    edges.push({
      edge,
      pathD: routed.pathD,
      labelX: routed.labelX,
      labelY: routed.labelY,
    });
  }

  return {
    width,
    height: totalHeight,
    stages,
    swimlaneBands,
    nodes: allPositioned,
    edges,
  };
}
