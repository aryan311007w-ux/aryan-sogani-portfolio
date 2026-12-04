"use client";

import type { KeyboardEvent } from "react";
import type { PositionedJourneyNode } from "@/lib/journey/layoutGraph";

interface JourneyNodeProps {
  positioned: PositionedJourneyNode;
  selected: boolean;
  isNeighbor: boolean;
  isDimmed: boolean;
  connectionCount: number;
  onSelect: (nodeId: string) => void;
}

const TYPE_PREFIX: Record<PositionedJourneyNode["node"]["type"], string> = {
  education: "EDU",
  skill: "SKL",
  project: "PRJ",
  competition: "CMP",
  experience: "EXP",
  achievement: "ACH",
  certification: "CRT",
};

function truncateLabel(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

export function JourneyNode({
  positioned,
  selected,
  isNeighbor,
  isDimmed,
  connectionCount,
  onSelect,
}: JourneyNodeProps) {
  const { node, x, y, width, height } = positioned;
  const prefix = TYPE_PREFIX[node.type];
  const isCompactSkill = node.type === "skill";

  const handleKeyDown = (event: KeyboardEvent<Element>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      onSelect(node.id);
    }
  };

  const opacityClass = isDimmed ? "opacity-35" : "opacity-100";
  const strokeColor = selected
    ? "var(--accent-primary)"
    : isNeighbor
      ? "var(--border-strong)"
      : "var(--border-hairline)";
  const fillColor = selected
    ? "var(--accent-soft)"
    : isNeighbor
      ? "var(--bg-surface)"
      : "var(--bg-surface)";
  const strokeWidth = selected ? 2 : isNeighbor ? 1.5 : 1;

  return (
    <g
      data-node-id={node.id}
      data-node-type={node.type}
      onClick={() => onSelect(node.id)}
      onKeyDown={handleKeyDown}
      className={`cursor-pointer transition-opacity ${opacityClass}`}
    >
      {/* Visual presentation layer hidden from AT so truncated badges never trigger label-content-name mismatch */}
      <g aria-hidden="true" className="pointer-events-none">
        {/* Main architectural frame */}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={isCompactSkill ? 2 : 0}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={node.type === "competition" && !selected ? "4 2" : undefined}
        />

        {/* Left vertical accent indicator bar on non-skill nodes and active nodes */}
        {!isCompactSkill || selected || isNeighbor ? (
          <rect
            x={x}
            y={y}
            width={selected ? 4 : 3}
            height={height}
            fill={selected || isNeighbor ? "var(--accent-signal)" : "var(--border-strong)"}
          />
        ) : null}

        {isCompactSkill ? (
          <>
            <text
              x={x + 10}
              y={y + height / 2 + 3.5}
              fontFamily="var(--font-mono)"
              fontSize="8.5"
              fill={selected ? "var(--accent-primary)" : "var(--ink-muted)"}
            >
              {prefix}
            </text>
            <text
              x={x + 34}
              y={y + height / 2 + 3.5}
              fontFamily="var(--font-sans)"
              fontSize="10.5"
              fontWeight={selected || isNeighbor ? "600" : "500"}
              fill="var(--ink-primary)"
            >
              {truncateLabel(node.label, 15)}
            </text>
            {connectionCount > 0 ? (
              <text
                x={x + width - 8}
                y={y + height / 2 + 3.5}
                textAnchor="end"
                fontFamily="var(--font-mono)"
                fontSize="8.5"
                fill={selected || isNeighbor ? "var(--accent-primary)" : "var(--ink-muted)"}
              >
                ·{connectionCount}
              </text>
            ) : null}
          </>
        ) : (
          <>
            <text
              x={x + 12}
              y={y + 18}
              fontFamily="var(--font-mono)"
              fontSize="8.5"
              letterSpacing="0.06em"
              fill={selected ? "var(--accent-primary)" : "var(--ink-muted)"}
            >
              {prefix} · {node.domain.toUpperCase()}
            </text>
            <text
              x={x + width - 10}
              y={y + 18}
              textAnchor="end"
              fontFamily="var(--font-mono)"
              fontSize="8.5"
              fill={selected ? "var(--accent-primary)" : "var(--ink-muted)"}
            >
              {connectionCount}L
            </text>
            <text
              x={x + 12}
              y={y + 37}
              fontFamily="var(--font-sans)"
              fontSize="11.5"
              fontWeight="600"
              fill="var(--ink-primary)"
            >
              {truncateLabel(node.label, 20)}
            </text>
            {node.subtitle ? (
              <text
                x={x + 12}
                y={y + 53}
                fontFamily="var(--font-mono)"
                fontSize="9"
                fill="var(--ink-secondary)"
              >
                {truncateLabel(node.subtitle, 23)}
              </text>
            ) : null}
          </>
        )}
      </g>

      {/* Accessible hit target with clean full-name ARIA semantics */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={isCompactSkill ? 2 : 0}
        fill="transparent"
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        aria-label={`${node.label} (${node.type}, ${connectionCount} connection${connectionCount === 1 ? "" : "s"}). Select to inspect details.`}
        className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
    </g>
  );
}
