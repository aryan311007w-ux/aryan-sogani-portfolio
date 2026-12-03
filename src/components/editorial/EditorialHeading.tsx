import type { ReactNode } from "react";

interface EditorialHeadingProps {
  as?: "h1" | "h2" | "h3";
  id?: string;
  children: ReactNode;
  className?: string;
}

export function EditorialHeading({
  as: Tag = "h2",
  id,
  children,
  className = "",
}: EditorialHeadingProps) {
  const scaleClass =
    Tag === "h1"
      ? "text-4xl font-semibold tracking-tight leading-[1.04] sm:text-5xl lg:text-[3.5rem]"
      : Tag === "h2"
        ? "text-2xl font-semibold tracking-tight leading-[1.15] sm:text-3xl"
        : "text-lg font-semibold tracking-tight leading-[1.25] sm:text-xl";

  return (
    <Tag id={id} className={`text-ink ${scaleClass} ${className}`}>
      {children}
    </Tag>
  );
}
