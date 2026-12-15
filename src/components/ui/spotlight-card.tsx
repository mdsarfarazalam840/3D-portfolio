import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Spotlight card: a soft light follows the pointer across the card surface.
 * Implemented with motion values + a radial-gradient template so the pointer
 * never triggers a React render.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(56, 225, 255, 0.13)",
}: {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, { damping: 30, stiffness: 220 });
  const smoothY = useSpring(y, { damping: 30, stiffness: 220 });
  const background = useMotionTemplate`radial-gradient(340px circle at ${smoothX}px ${smoothY}px, ${spotlightColor}, transparent 70%)`;

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(event.clientX - rect.left);
    y.set(event.clientY - rect.top);
  };

  return (
    <div ref={ref} onPointerMove={onPointerMove} className={cn("spotlight-card", className)}>
      <motion.div aria-hidden="true" className="spotlight-card__glow" style={{ background }} />
      {children}
    </div>
  );
}

/**
 * Magnetic: the child leans toward the pointer while it is nearby, then springs
 * home. Subtle (max offset ~ strength px) so it feels physical, not gimmicky.
 */
export function Magnetic({
  children,
  className,
  strength = 14,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { damping: 15, stiffness: 220 });
  const springY = useSpring(y, { damping: 15, stiffness: 220 });

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = event.clientX - rect.left - rect.width / 2;
    const relY = event.clientY - rect.top - rect.height / 2;
    x.set((relX / rect.width) * strength * 2);
    y.set((relY / rect.height) * strength * 2);
  };

  const onPointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={cn("inline-block", className)}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={{ x: springX, y: springY }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Shimmer button: the primary CTA. Its sheen sweeps the face while a faint
 * ring of light sits behind it, so the one action we want people to take is
 * the brightest thing in view.
 */
export function ShimmerButton({
  children,
  className,
  href,
  onClick,
  download,
}: {
  children: ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  download?: string;
}) {
  const inner = (
    <>
      <span className="shimmer-button__shine" aria-hidden="true" />
      <span className="shimmer-button__label">{children}</span>
    </>
  );
  const classes = cn("shimmer-button", className);

  if (href) {
    return (
      <a className={classes} href={href} onClick={onClick} download={download}>
        {inner}
      </a>
    );
  }

  return (
    <button className={classes} onClick={onClick} type="button">
      {inner}
    </button>
  );
}
