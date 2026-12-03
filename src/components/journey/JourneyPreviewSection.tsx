import Link from "next/link";
import { MetaLabel } from "@/components/editorial/MetaLabel";
import { MotionReveal } from "@/components/editorial/MotionReveal";
import type { JourneyGraph } from "@/lib/schemas";

interface JourneyPreviewSectionProps {
  graph: JourneyGraph;
}

export function JourneyPreviewSection({ graph }: JourneyPreviewSectionProps) {
  const featuredNodes = [
    graph.nodes.find((n) => n.id === "edu-iiit-pune-btech-ece"),
    graph.nodes.find((n) => n.id === "proj-sih-team-catalyst"),
    graph.nodes.find((n) => n.id === "comp-smart-india-hackathon"),
    graph.nodes.find((n) => n.id === "comp-toggle-wars"),
  ].filter((node): node is NonNullable<typeof node> => Boolean(node));

  const projectCount = graph.nodes.filter((n) => n.type === "project").length;
  const competitionCount = graph.nodes.filter(
    (n) => n.type === "competition"
  ).length;
  const skillCount = graph.nodes.filter((n) => n.type === "skill").length;

  return (
    <MotionReveal>
      <div className="border border-hairline bg-surface p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <MetaLabel tone="accent" bordered>
                Verified Graph Engine
              </MetaLabel>
              <MetaLabel bordered>
                {graph.summary.totalNodes} Public Nodes ·{" "}
                {graph.summary.totalEdges} Evidence Edges
              </MetaLabel>
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
              Trace skills, builds, education, and competitions as one connected
              evidence graph.
            </h3>
          </div>

          <Link
            href="/journey"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center border border-accent bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Open Interactive Journey Map →
          </Link>
        </div>

        {/* Summary Topology Counts */}
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="border border-hairline bg-canvas/55 p-3.5">
            <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
              Verified Builds
            </dt>
            <dd className="tabular-telemetry mt-1 text-2xl font-semibold text-ink">
              {projectCount}
            </dd>
          </div>
          <div className="border border-hairline bg-canvas/55 p-3.5">
            <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
              Competitions
            </dt>
            <dd className="tabular-telemetry mt-1 text-2xl font-semibold text-ink">
              {competitionCount}
            </dd>
          </div>
          <div className="border border-hairline bg-canvas/55 p-3.5">
            <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
              Skills Indexed
            </dt>
            <dd className="tabular-telemetry mt-1 text-2xl font-semibold text-ink">
              {skillCount}
            </dd>
          </div>
          <div className="border border-hairline bg-canvas/55 p-3.5">
            <dt className="tabular-telemetry text-[10px] tracking-widest text-ink-muted uppercase">
              Evidence Links
            </dt>
            <dd className="tabular-telemetry mt-1 text-2xl font-semibold text-accent">
              {graph.summary.totalEdges}
            </dd>
          </div>
        </dl>

        {/* Highlighted Entry Points into /journey?node=... */}
        <div className="mt-6 border-t border-hairline pt-5">
          <p className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
            Inspect Key Verified Nodes Directly
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {featuredNodes.map((node) => (
              <Link
                key={node.id}
                href={`/journey?node=${encodeURIComponent(node.id)}`}
                className="group flex min-h-[56px] items-center justify-between gap-3 border border-hairline bg-canvas/45 p-3.5 transition-colors hover:border-hairline-strong hover:bg-subtle"
              >
                <div className="min-w-0">
                  <p className="tabular-telemetry text-[10px] tracking-widest text-accent uppercase">
                    {node.type} · {node.domain}
                  </p>
                  <p className="truncate text-sm font-medium text-ink group-hover:text-accent">
                    {node.label}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="tabular-telemetry shrink-0 text-xs text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                >
                  Inspect ↗
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-muted">
            Public graph excludes {graph.summary.excludedDraftOrPendingCount}{" "}
            unverified draft/pending records by design.
          </p>
        </div>
      </div>
    </MotionReveal>
  );
}
