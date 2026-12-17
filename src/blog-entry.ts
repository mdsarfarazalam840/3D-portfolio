/**
 * Browser entry for the statically generated blog pages.
 *
 * `scripts/generate-site.mjs` writes blog/index.html and blog/<slug>/index.html
 * with the markup pre-rendered, so this only attaches light interactions:
 * the reading-progress bar on post pages. No framework, no hydration cost.
 * (Styles come from the stylesheet the page shell links, not from here.)
 */

const bar = document.getElementById("reading-progress");
if (bar) {
  let frame = 0;
  const update = () => {
    frame = 0;
    const doc = document.documentElement;
    const max = Math.max(doc.scrollHeight - doc.clientHeight, 1);
    const progress = Math.min(Math.max(window.scrollY / max, 0), 1);
    bar.style.transform = `scaleX(${progress})`;
  };
  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
}
