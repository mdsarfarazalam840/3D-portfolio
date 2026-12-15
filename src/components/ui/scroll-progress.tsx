import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Scroll progress: the hairline at the very top of the viewport that fills as
 * the page is read. One pixel tall, signal-cyan, so it informs without adding
 * chrome.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { damping: 40, stiffness: 240, restDelta: 0.001 });

  return <motion.div aria-hidden="true" className="scroll-progress" style={{ scaleX }} />;
}
