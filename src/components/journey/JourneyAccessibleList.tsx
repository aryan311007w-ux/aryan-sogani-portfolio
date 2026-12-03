"use client";

import Link from "next/link";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import type {
  JourneyAccessibleNode,
  JourneyNode,
  JourneyNodeType,
} from "@/lib/schemas";

interface JourneyAccessibleListProps {
  nodes: readonly JourneyNode[];
  accessibleIndex: readonly JourneyAccessibleNode[];
  selectedNodeId: string | null;
  typeFilter: "all" | JourneyNodeType;
  onSelectNode: (nodeId: string) => void;
}

const GROUP_ORDER: readonly { type: JourneyNodeType; title: string }[] = [
  { type: "project", title: "Verified Projects" },
  { type: "competition", title: "Hackathons & Competitions" },
  { type: "education", title: "Education & Milestones" },
  { type: "skill", title: "Technical Skills" },
  { type: "experience", title: "Experience" },
  { type: "achievement", title: "Achievements" },
  { type: "certification", title: "Certifications" },
];

export function JourneyAccessibleList({
  nodes,
  accessibleIndex,
  selectedNodeId,
  typeFilter,
  onSelectNode,
}: JourneyAccessibleListProps) {
  const accessibleById = new Map(accessibleIndex.map((a) => [a.id, a]));
  const filteredNodes =
    typeFilter === "all"
      ? nodes
      : nodes.filter((node) => node.type === typeFilter);

  return (
    <div
      className="space-y-5"
      aria-label="Accessible Engineering Journey relationship explorer"
    >
      {GROUP_ORDER.map((group) => {
        const groupNodes = filteredNodes.filter((n) => n.type === group.type);
        if (groupNodes.length === 0) return null;

        return (
          <section
            key={group.type}
            aria-labelledby={`journey-list-group-${group.type}`}
            className="border border-hairline bg-surface"
          >
            <div className="flex items-center justify-between border-b border-hairline bg-subtle/45 px-4 py-3">
              <h3
                id={`journey-list-group-${group.type}`}
                className="tabular-telemetry text-xs font-semibold tracking-widest text-ink uppercase"
              >
                {group.title}
              </h3>
              <span className="tabular-telemetry text-xs text-ink-muted">
                {groupNodes.length}
              </span>
            </div>

            <ul className="divide-y divide-hairline">
              {groupNodes.map((node) => {
                const selected = node.id === selectedNodeId;
                const accessible = accessibleById.get(node.id);
                const connections = accessible?.connections ?? [];

                return (
                  <li key={node.id} className="p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelectNode(node.id)}
                        className={`min-h-[44px] flex-1 text-left transition-colors ${
                          selected ? "text-accent" : "text-ink hover:text-accent"
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold">
                            {node.label}
                          </span>
                          <MetaLabel
                            tone={selected ? "accent" : "default"}
                            bordered
                          >
                            {node.domain}
                          </MetaLabel>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                          {node.accessibilitySummary}
                        </p>
                      </button>

                      {node.href ? (
                        node.href.startsWith("/") ? (
                          <Link
                            href={node.href}
                            className="tabular-telemetry inline-flex min-h-[40px] shrink-0 items-center border border-hairline-strong px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle"
                          >
                            Case Study →
                          </Link>
                        ) : (
                          <a
                            href={node.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tabular-telemetry inline-flex min-h-[40px] shrink-0 items-center border border-hairline px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-hairline-strong hover:bg-subtle"
                          >
                            Reference ↗
                          </a>
                        )
                      ) : null}
                    </div>

                    {connections.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {connections.map((conn) => (
                          <button
                            key={conn.edgeId}
                            type="button"
                            onClick={() => onSelectNode(conn.peerId)}
                            className={`border px-2.5 py-1 tabular-telemetry text-[11px] transition-colors ${
                              conn.peerId === selectedNodeId
                                ? "border-accent bg-accent-soft text-accent"
                                : "border-hairline bg-canvas text-ink-secondary hover:border-hairline-strong hover:text-ink"
                            }`}
                          >
                            {conn.relation}: {conn.peerLabel}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
