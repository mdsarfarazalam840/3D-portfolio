import { cn } from "@/lib/utils";

/**
 * Meteors: a deterministic shower of falling light streaks. Purely decorative
 * and CSS-only, so it costs the main thread nothing. Values are derived from
 * the index rather than Math.random() so re-renders never reshuffle the sky.
 */
export function Meteors({ number = 14, className }: { number?: number; className?: string }) {
  return (
    <div className={cn("meteors", className)} aria-hidden="true">
      {Array.from({ length: number }).map((_, index) => (
        <span
          key={index}
          className="meteor"
          style={{
            left: `${(index * 37 + 11) % 100}%`,
            animationDelay: `${((index * 0.7) % 6).toFixed(2)}s`,
            animationDuration: `${(4 + (index % 5) * 1.4).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}
