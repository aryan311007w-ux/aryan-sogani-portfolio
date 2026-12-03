"use client";

import { useMemo, useState } from "react";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { computeJourneySchematicLayout } from "@/lib/journey/layoutGraph";
import type { JourneyGraph, JourneyNodeType } from "@/lib/schemas";
import { JourneyAccessibleList } from "./JourneyAccessibleList";
import { JourneyInspector } from "./JourneyInspector";
import { JourneyNode } from "./JourneyNode";

interface JourneyGraphProps {
  graph: JourneyGraph;
  initialSelectedNodeId?: string;
}

const NODE_FILTER_OPTIONS: readonly {
  id: "all" | JourneyNodeType;
  label: string;
}[] = [
  { id: "all", label: "All Verified Nodes" },
  { id: "project", label: "Projects" },
  { id: "competition", label: "Competitions" },
  { id: "education", label: "Education" },
  { id: "skill", label: "Skills" },
];

export function JourneyGraph({
  graph,
  initialSelectedNodeId,
}: JourneyGraphProps) {
  const nodeById = useMemo(
    () => new Map(graph.nodes.map((node) => [node.id, node])),
    [graph.nodes]
  );

  const accessibleById = useMemo(
    () => new Map(graph.accessibleIndex.map((entry) => [entry.id, entry])),
    [graph.accessibleIndex]
  );

  const defaultNodeId =
    initialSelectedNodeId && nodeById.has(initialSelectedNodeId)
      ? initialSelectedNodeId
      : nodeById.has("proj-sih-team-catalyst")
        ? "proj-sih-team-catalyst"
        : graph.nodes[0]?.id ?? null;

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    defaultNodeId
  );
  const [typeFilter, setTypeFilter] = useState<"all" | JourneyNodeType>("all");
  const [desktopViewMode, setDesktopViewMode] = useState<"schematic" | "list">(
    "schematic"
  );

  const layout = useMemo(() => computeJourneySchematicLayout(graph), [graph]);

  const selectedNode = selectedNodeId ? nodeById.get(selectedNodeId) ?? null : null;
  const selectedAccessible = selectedNodeId
    ? accessibleById.get(selectedNodeId) ?? null
    : null;

  const connectedNodeIds = useMemo(() => {
    const ids = new Set<string>();
    if (!selectedAccessible) return ids;
    for (const conn of selectedAccessible.connections) {
      ids.add(conn.peerId);
    }
    return ids;
  }, [selectedAccessible]);

  const connectedEdgeIds = useMemo(() => {
    const ids = new Set<string>();
    if (!selectedAccessible) return ids;
    for (const conn of selectedAccessible.connections) {
      ids.add(conn.edgeId);
    }
    return ids;
  }, [selectedAccessible]);

  return (
    <div className="space-y-6">
      {/* Control Toolbar */}
      <div className="flex flex-col justify-between gap-4 border border-hairline bg-surface p-4 sm:p-5 lg:flex-row lg:items-center">
        <div
          role="group"
          aria-label="Filter journey nodes by entity type"
          className="flex flex-wrap items-center gap-2"
        >
          {NODE_FILTER_OPTIONS.map((option) => {
            const active = typeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTypeFilter(option.id)}
                className={`min-h-[40px] border px-3 py-1.5 tabular-telemetry text-xs font-medium transition-colors ${
                  active
                    ? "border-hairline-strong bg-ink text-canvas"
                    : "border-hairline bg-canvas text-ink-secondary hover:border-hairline-strong hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <MetaLabel tone="baseline" bordered>
            {graph.summary.totalNodes} Verified Nodes · {graph.summary.totalEdges}{" "}
            Edges
          </MetaLabel>

          {/* Desktop/Tablet toggle between SVG Schematic and Accessible List */}
          <div
            role="group"
            aria-label="Journey visualization view mode"
            className="hidden items-center gap-1 md:flex"
          >
            <button
              type="button"
              aria-pressed={desktopViewMode === "schematic"}
              onClick={() => setDesktopViewMode("schematic")}
              className={`min-h-[40px] border px-3 py-1.5 tabular-telemetry text-xs font-medium transition-colors ${
                desktopViewMode === "schematic"
                  ? "border-hairline-strong bg-ink text-canvas"
                  : "border-hairline bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              Schematic SVG
            </button>
            <button
              type="button"
              aria-pressed={desktopViewMode === "list"}
              onClick={() => setDesktopViewMode("list")}
              className={`min-h-[40px] border px-3 py-1.5 tabular-telemetry text-xs font-medium transition-colors ${
                desktopViewMode === "list"
                  ? "border-hairline-strong bg-ink text-canvas"
                  : "border-hairline bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              Structured List
            </button>
          </div>
        </div>
      </div>

      {/* Live Announcement for Screen Readers */}
      <div aria-live="polite" className="sr-only">
        {selectedNode
          ? `Selected ${selectedNode.type}: ${selectedNode.label}. ${connectedNodeIds.size} connected nodes highlighted.`
          : "No journey node selected."}
      </div>

      {/* Desktop / Tablet Schematic + Inspector Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 lg:col-span-8">
          {/* Desktop SVG Schematic (md and above when schematic mode selected) */}
          {desktopViewMode === "schematic" ? (
            <div className="hidden border border-hairline bg-surface p-4 md:block">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2.5">
                <span className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
                  ARCHITECTURAL EVIDENCE SCHEMATIC · PUBLIC VERIFIED NODES ONLY
                </span>
                <span className="tabular-telemetry text-[11px] text-ink-muted">
                  Tab / Enter / Click any node to highlight connections
                </span>
              </div>

              <div className="w-full max-w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${layout.width} ${layout.height}`}
                  role="region"
                  aria-label="Interactive Engineering Journey Map schematic"
                  className="editorial-grid-bg h-auto w-full min-w-[720px] border border-hairline/70 lg:min-w-0"
                >
                  {/* Column Stage Headers */}
                  {layout.stages.map((stage) => (
                    <g key={stage.columnIndex}>
                      <line
                        x1={stage.x}
                        y1={56}
                        x2={stage.x + stage.width}
                        y2={56}
                        stroke="var(--border-hairline)"
                        strokeWidth="1"
                      />
                      <text
                        x={stage.x}
                        y={28}
                        fontFamily="var(--font-mono)"
                        fontSize="10"
                        fontWeight="600"
                        letterSpacing="0.08em"
                        fill="var(--ink-primary)"
                      >
                        {stage.title}
                      </text>
                      <text
                        x={stage.x}
                        y={44}
                        fontFamily="var(--font-mono)"
                        fontSize="9"
                        fill="var(--ink-muted)"
                      >
                        {stage.subtitle}
                      </text>
                    </g>
                  ))}

                  {/* Swimlane domain bands inside Capabilities */}
                  {layout.swimlaneBands.map((band) => (
                    <g key={band.domain}>
                      <rect
                        x={224}
                        y={band.y}
                        width={364}
                        height={band.height}
                        fill="var(--bg-subtle)"
                        fillOpacity="0.45"
                        stroke="var(--border-hairline)"
                        strokeWidth="1"
                      />
                      <text
                        x={234}
                        y={band.y + 15}
                        fontFamily="var(--font-mono)"
                        fontSize="9"
                        letterSpacing="0.08em"
                        fill="var(--ink-secondary)"
                      >
                        {band.label.toUpperCase()}
                      </text>
                    </g>
                  ))}

                  {/* Evidence Edges Layer */}
                  <g aria-hidden="true">
                    {layout.edges.map((routed) => {
                      const highlighted = connectedEdgeIds.has(routed.edge.id);
                      const dimmed =
                        selectedNodeId !== null && !highlighted;
                      return (
                        <path
                          key={routed.edge.id}
                          d={routed.pathD}
                          fill="none"
                          stroke={
                            highlighted
                              ? "var(--accent-primary)"
                              : "var(--border-hairline)"
                          }
                          strokeWidth={highlighted ? 2.2 : 1}
                          strokeOpacity={dimmed ? 0.3 : 1}
                        />
                      );
                    })}
                  </g>

                  {/* Clickable & Keyboard-Accessible Nodes Layer */}
                  {layout.nodes.map((positioned) => {
                    const isSelected = positioned.node.id === selectedNodeId;
                    const isNeighbor = connectedNodeIds.has(positioned.node.id);
                    const matchesFilter =
                      typeFilter === "all" ||
                      positioned.node.type === typeFilter;

                    const isDimmed =
                      (!matchesFilter && !isSelected && !isNeighbor) ||
                      (selectedNodeId !== null &&
                        !isSelected &&
                        !isNeighbor &&
                        typeFilter === "all");

                    const connectionCount =
                      accessibleById.get(positioned.node.id)?.connections
                        .length ?? 0;

                    return (
                      <JourneyNode
                        key={positioned.node.id}
                        positioned={positioned}
                        selected={isSelected}
                        isNeighbor={isNeighbor}
                        isDimmed={isDimmed}
                        connectionCount={connectionCount}
                        onSelect={setSelectedNodeId}
                      />
                    );
                  })}
                </svg>
              </div>
            </div>
          ) : (
            <div className="hidden md:block">
              <JourneyAccessibleList
                nodes={graph.nodes}
                accessibleIndex={graph.accessibleIndex}
                selectedNodeId={selectedNodeId}
                typeFilter={typeFilter}
                onSelectNode={setSelectedNodeId}
              />
            </div>
          )}

          {/* Mobile Default: Structured Accessible Relationship Explorer (< 768px) */}
          <div className="md:hidden">
            <JourneyAccessibleList
              nodes={graph.nodes}
              accessibleIndex={graph.accessibleIndex}
              selectedNodeId={selectedNodeId}
              typeFilter={typeFilter}
              onSelectNode={setSelectedNodeId}
            />
          </div>
        </div>

        {/* Sticky Desktop / Inline Mobile Inspector */}
        <div className="lg:sticky lg:top-24 lg:col-span-4">
          <JourneyInspector
            node={selectedNode}
            accessibleNode={selectedAccessible}
            onSelectNode={setSelectedNodeId}
          />
        </div>
      </div>

      {/* Synchronized Screen-Reader Textual Graph Equivalent */}
      <details className="border border-hairline bg-surface p-4">
        <summary className="cursor-pointer tabular-telemetry text-xs font-medium tracking-wider text-ink uppercase">
          Complete Textual Evidence Index ({graph.summary.totalNodes} Nodes ·{" "}
          {graph.summary.totalEdges} Directed Edges)
        </summary>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {graph.accessibleIndex.map((item) => (
            <li
              key={item.id}
              className="border border-hairline bg-canvas/55 p-3 text-xs"
            >
              <button
                type="button"
                onClick={() => setSelectedNodeId(item.id)}
                className="font-semibold text-ink underline decoration-hairline underline-offset-4 hover:text-accent"
              >
                {item.label}
              </button>
              <span className="tabular-telemetry ml-2 text-[10px] text-ink-muted uppercase">
                [{item.type}]
              </span>
              <p className="mt-1 text-ink-secondary">
                {item.accessibilitySummary}
              </p>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
