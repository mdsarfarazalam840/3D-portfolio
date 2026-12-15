import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Border beam: one point of light travelling around the border of its parent.
 * The parent must be `position: relative` with a border radius; the beam
 * inherits the radius and is masked down to the 1px ring.
 */
export function BorderBeam({
  className,
  duration = 9,
  delay = 0,
}: {
  className?: string;
  duration?: number;
  delay?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("border-beam", className)}
      style={{ "--beam-duration": `${duration}s`, "--beam-delay": `${delay}s` } as CSSProperties}
    />
  );
}
