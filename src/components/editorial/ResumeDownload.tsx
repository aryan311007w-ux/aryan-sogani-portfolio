interface ResumeDownloadProps {
  href: string;
  fileName: string;
  label?: string;
  variant?: "primary" | "outline" | "compact";
  className?: string;
}

export function ResumeDownload({
  href,
  fileName,
  label = "Download Résumé",
  variant = "primary",
  className = "",
}: ResumeDownloadProps) {
  const variantStyles =
    variant === "primary"
      ? "border border-accent bg-accent px-5 py-3 text-sm font-semibold text-accent-ink hover:border-accent-hover hover:bg-accent-hover"
      : variant === "outline"
        ? "border border-hairline-strong bg-surface px-5 py-3 text-sm font-semibold text-ink hover:bg-subtle"
        : "border border-hairline-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-subtle";

  return (
    <a
      href={href}
      download={fileName}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 transition-colors ${variantStyles} ${className}`}
    >
      <span>{label}</span>
      <span aria-hidden="true" className="tabular-telemetry text-xs">
        ↓ PDF
      </span>
    </a>
  );
}
