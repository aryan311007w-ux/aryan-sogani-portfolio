interface ProjectArchitectureDiagramProps {
  projectTitle: string;
  techLabels: readonly string[];
}

export function ProjectArchitectureDiagram({
  projectTitle,
  techLabels,
}: ProjectArchitectureDiagramProps) {
  return (
    <figure className="editorial-grid-bg border border-hairline bg-surface p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2.5">
        <span className="tabular-telemetry text-[11px] tracking-widest text-ink-muted uppercase">
          SYSTEM SCHEMATIC // DOCUMENTED CONTRIBUTIONS
        </span>
        <span className="tabular-telemetry text-[11px] text-accent uppercase">
          {techLabels.join(" · ")}
        </span>
      </div>

      <svg
        viewBox="0 0 640 200"
        className="h-auto w-full"
        role="img"
        aria-label={`Architectural schematic for ${projectTitle} illustrating React client, REST APIs with JWT and RBAC, Node.js and Express.js backend, and MongoDB storage.`}
      >
        {/* Connection Arrows */}
        <line
          x1="158"
          y1="100"
          x2="222"
          y2="100"
          stroke="var(--accent-signal)"
          strokeWidth="1.5"
        />
        <line
          x1="418"
          y1="100"
          x2="482"
          y2="100"
          stroke="var(--ink-primary)"
          strokeWidth="1.25"
        />

        {/* Client Layer */}
        <rect
          x="18"
          y="58"
          width="140"
          height="84"
          fill="var(--bg-subtle)"
          stroke="var(--border-strong)"
          strokeWidth="1"
        />
        <text
          x="88"
          y="88"
          textAnchor="middle"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fill="var(--ink-muted)"
        >
          CLIENT LAYER
        </text>
        <text
          x="88"
          y="108"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fontFamily="var(--font-sans)"
          fill="var(--ink-primary)"
        >
          React Portal
        </text>
        <text
          x="88"
          y="126"
          textAnchor="middle"
          fontSize="9"
          fontFamily="var(--font-mono)"
          fill="var(--ink-secondary)"
        >
          Vercel Hosted
        </text>

        {/* API + Auth + RBAC Layer (Documented Contributions) */}
        <rect
          x="222"
          y="34"
          width="196"
          height="132"
          fill="var(--bg-surface)"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
        />
        <text
          x="320"
          y="58"
          textAnchor="middle"
          fontSize="9"
          fontFamily="var(--font-mono)"
          fill="var(--accent-primary)"
        >
          DOCUMENTED CONTRIBUTIONS
        </text>
        <text
          x="320"
          y="80"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fontFamily="var(--font-sans)"
          fill="var(--ink-primary)"
        >
          Node.js + Express.js
        </text>
        <line
          x1="242"
          y1="92"
          x2="398"
          y2="92"
          stroke="var(--border-hairline)"
          strokeWidth="1"
        />
        <text
          x="320"
          y="112"
          textAnchor="middle"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fill="var(--ink-secondary)"
        >
          • REST APIs
        </text>
        <text
          x="320"
          y="130"
          textAnchor="middle"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fill="var(--ink-secondary)"
        >
          • JWT Authentication
        </text>
        <text
          x="320"
          y="148"
          textAnchor="middle"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fill="var(--ink-secondary)"
        >
          • Role-Based Access Control
        </text>

        {/* Database Layer */}
        <rect
          x="482"
          y="58"
          width="140"
          height="84"
          fill="var(--bg-subtle)"
          stroke="var(--border-strong)"
          strokeWidth="1"
        />
        <text
          x="552"
          y="88"
          textAnchor="middle"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fill="var(--ink-muted)"
        >
          PERSISTENCE
        </text>
        <text
          x="552"
          y="108"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fontFamily="var(--font-sans)"
          fill="var(--ink-primary)"
        >
          MongoDB
        </text>
        <text
          x="552"
          y="126"
          textAnchor="middle"
          fontSize="9"
          fontFamily="var(--font-mono)"
          fill="var(--ink-secondary)"
        >
          Civic Issue Records
        </text>
      </svg>

      <figcaption className="mt-3 border-t border-hairline pt-2.5 tabular-telemetry text-[11px] text-ink-muted">
        Architectural system schematic derived strictly from documented stack
        and individual team contributions — not a product UI screenshot.
      </figcaption>
    </figure>
  );
}
