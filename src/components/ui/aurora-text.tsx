import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Aurora text: a slow light sweep travelling across the glyphs, drawn with a
 * clipped animated gradient. It is the one loud accent of the page, so it is
 * spent exactly once per view (the hero's closing line).
 */
export function AuroraText({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("aurora-text", className)}>{children}</span>;
}
