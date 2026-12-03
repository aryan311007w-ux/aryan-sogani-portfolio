import type { ReactNode } from "react";

interface SocialLinkProps {
  href: string;
  label: string;
  handle?: string;
  variant?: "inline" | "pill" | "row";
  trailing?: ReactNode;
  className?: string;
}

export function SocialLink({
  href,
  label,
  handle,
  variant = "inline",
  trailing,
  className = "",
}: SocialLinkProps) {
  if (variant === "pill") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex min-h-[44px] items-center gap-2 border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-hairline-strong hover:bg-subtle ${className}`}
      >
        <span>{label}</span>
        {handle ? (
          <span className="tabular-telemetry text-xs text-ink-muted">
            @{handle}
          </span>
        ) : null}
        <span aria-hidden="true" className="tabular-telemetry text-xs text-accent">
          ↗
        </span>
      </a>
    );
  }

  if (variant === "row") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`group flex min-h-[44px] items-center justify-between gap-4 border-b border-hairline py-3.5 transition-colors hover:border-hairline-strong ${className}`}
      >
        <div className="min-w-0">
          <span className="block text-sm font-medium text-ink group-hover:text-accent">
            {label}
          </span>
          {handle ? (
            <span className="tabular-telemetry block truncate text-xs text-ink-muted">
              {handle}
            </span>
          ) : null}
        </div>
        <span className="tabular-telemetry shrink-0 text-xs text-accent transition-transform group-hover:translate-x-0.5">
          {trailing ?? "Open ↗"}
        </span>
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:text-accent hover:decoration-accent ${className}`}
    >
      <span>{label}</span>
      <span aria-hidden="true" className="tabular-telemetry text-xs text-accent">
        ↗
      </span>
    </a>
  );
}
