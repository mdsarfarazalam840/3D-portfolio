import { useRef, type ElementType, type ReactNode, createElement } from "react";
import { motion, useScroll, useTransform, useSpring, useMotionTemplate, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Text reveal: words fade and lift into place one after another, scrubbed by
 * scroll position rather than fired once. Reads as the sentence assembling
 * itself as you arrive.
 */
export function TextReveal({
  text,
  className,
  as,
}: {
  text: string;
  className?: string;
  as?: ElementType;
}) {
  const container = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start 0.9", "start 0.35"],
  });
  const words = text.split(" ");
  const Tag = as ?? "p";

  return createElement(
    Tag,
    { className },
    <span ref={container} className="text-reveal">
      {words.map((word, index) => {
        const start = index / words.length;
        const end = start + 1 / words.length;
        return (
          <Word key={`${word}-${index}`} progress={scrollYProgress} range={[start, end]}>
            {word}
          </Word>
        );
      })}
    </span>,
  );
}

function Word({
  children,
  progress,
  range,
}: {
  children: ReactNode;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const smoothOpacity = useSpring(opacity, { damping: 60, stiffness: 300 });
  const y = useTransform(progress, range, [12, 0]);
  const blurAmount = useTransform(progress, range, [6, 0]);
  const filter = useMotionTemplate`blur(${blurAmount}px)`;

  return (
    <motion.span className={cn("inline-block will-change-[opacity,transform]")} style={{ opacity: smoothOpacity, y, filter }}>
      {children}
      <span>&nbsp;</span>
    </motion.span>
  );
}
