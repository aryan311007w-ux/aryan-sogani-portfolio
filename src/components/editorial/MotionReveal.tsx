import type { ReactNode } from "react";

interface MotionRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Zero-JS Server Component section wrapper preserving crisp editorial rhythm
 * without shipping client hydration boundaries around static content sections.
 */
export function MotionReveal({
  children,
  className = "",
}: MotionRevealProps) {
  return <div className={className}>{children}</div>;
}
