"use client";

import Link from "next/link";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { SocialLink } from "@/components/editorial/SocialLink";
import type { JourneyAccessibleNode, JourneyNode } from "@/lib/schemas";

interface JourneyInspectorProps {
  node: JourneyNode | null;
  accessibleNode: JourneyAccessibleNode | null;
  onSelectNode: (nodeId: string) => void;
}

const RELATION_LABELS: Record<
  JourneyAccessibleNode["connections"][number]["relation"],
  string
> = {
  USES: "Uses",
  ASSOCIATED_WITH: "Associated with",
  APPLIED_IN: "Applied in",
  BUILT_AT: "Built at",
  VALIDATED_BY: "Validated by",
  EVOLVED_TO: "Evolved to",
};

export function JourneyInspector({
  node,
  accessibleNode,
  onSelectNode,
}: JourneyInspectorProps) {
  if (!node || !accessibleNode) {
    return (
      <aside
        aria-label="Node inspector"
        className="border border-hairline bg-surface p-5"
      >
        <p className="tabular-telemetry text-xs tracking-widest text-ink-muted uppercase">
          Inspector
        </p>
        <p className="mt-2 text-sm text-ink-secondary">
          Select any node in the Engineering Journey Map or Structured List to
          inspect verified evidence and connected neighbors.
        </p>
      </aside>
    );
  }

  const isInternalLink = Boolean(node.href?.startsWith("/"));

  return (
    <aside
      aria-label="Selected journey node inspector"
      className="border border-hairline bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <MetaLabel tone="accent" bordered>
            {node.type}
          </MetaLabel>
          <MetaLabel bordered>{node.domain}</MetaLabel>
        </div>
        <span className="tabular-telemetry text-[11px] text-ink-muted">
          {accessibleNode.connections.length} connection
          {accessibleNode.connections.length === 1 ? "" : "s"}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-semibold tracking-tight text-ink">
        {node.label}
      </h3>
      {node.subtitle ? (
        <p className="tabular-telemetry mt-1 text-xs text-ink-muted">
          {node.subtitle}
        </p>
      ) : null}

      <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
        {node.accessibilitySummary}
      </p>

      {node.provenance ? (
        <div className="mt-4 border border-hairline bg-subtle/45 p-3">
          <p className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
            Provenance · {node.provenance.sourceType}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            {node.provenance.sourceNote}
          </p>
        </div>
      ) : null}

      {node.href ? (
        <div className="mt-4">
          {isInternalLink ? (
            <Link
              href={node.href}
              className="inline-flex min-h-[44px] items-center justify-center border border-accent bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              Open Full Monograph →
            </Link>
          ) : (
            <SocialLink
              href={node.href}
              label="Open Verified Reference"
              variant="pill"
            />
          )}
        </div>
      ) : null}

      <div className="mt-5 border-t border-hairline pt-4">
        <p className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
          Connected Evidence ({accessibleNode.connections.length})
        </p>

        {accessibleNode.connections.length === 0 ? (
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Core foundational capability without direct project-edge links yet
            in the current verified dataset.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {accessibleNode.connections.map((conn) => (
              <li key={conn.edgeId}>
                <button
                  type="button"
                  onClick={() => onSelectNode(conn.peerId)}
                  className="flex w-full min-h-[42px] items-center justify-between gap-3 border border-hairline bg-canvas/55 px-3 py-2 text-left transition-colors hover:border-hairline-strong hover:bg-subtle"
                >
                  <span className="min-w-0">
                    <span className="tabular-telemetry block text-[10px] tracking-wider text-accent uppercase">
                      {conn.direction === "outgoing" ? "→" : "←"}{" "}
                      {RELATION_LABELS[conn.relation]} ({conn.peerType})
                    </span>
                    <span className="block truncate text-xs font-medium text-ink">
                      {conn.peerLabel}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="tabular-telemetry shrink-0 text-xs text-ink-muted"
                  >
                    Inspect →
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
