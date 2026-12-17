/**
 * Generates the static OG share cards (1200x630) into public/og/.
 *
 * One card per Core depth layer, one for the site root, one for each blog
 * post. Runs offline at build-prep time (npm run generate:og); output is
 * committed so the runtime site and CI never need this dependency.
 *
 * Requires `sharp` (devDependency). Fonts: uses Syne + IBM Plex Mono when
 * installed on the machine, otherwise falls back to system fonts.
 */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const outDir = path.join(root, "public", "og");
mkdirSync(outDir, { recursive: true });

const identity = {
  ink: "#050608",
  inkRaised: "#0A0C10",
  bone: "#E9EDF2",
  signal: "#38E1FF",
  signalDeep: "#06222B",
  incident: "#FFB454",
};

const THUMB = path.join(outDir, "og-thumb.png");

const escapeXml = (s) =>
  String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);

/** Subtitles run past the card edge on long descriptions; clip with an ellipsis. */
function truncate(text, max = 78) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

/** Cards are drawn as SVG (crisp text, exact palette) then rasterized by sharp. */
function cardSvg({ kicker, title, sub, layerIndex = null, tag = null }) {
  const W = 1200;
  const H = 630;
  const rings = [];
  // Five concentric ring hints on the right edge: the Core, abstracted.
  const centers = [
    { cx: 1010, cy: 315, r: 210, o: 0.16 },
    { cx: 1010, cy: 315, r: 158, o: 0.2 },
    { cx: 1010, cy: 315, r: 112, o: 0.26 },
    { cx: 1010, cy: 315, r: 70, o: 0.34 },
  ];
  centers.forEach((c, i) => {
    const active = layerIndex === null ? i === 3 : i === layerIndex;
    rings.push(
      `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="none" stroke="${identity.signal}" stroke-width="${active ? 3 : 1.5}" opacity="${active ? 0.9 : c.o}" />`,
    );
  });
  rings.push(
    `<circle cx="1010" cy="315" r="34" fill="${identity.signal}" opacity="${layerIndex === null || layerIndex === 4 ? 0.85 : 0.25}" />`,
  );
  if (layerIndex === 3) {
    // The incident ring gets the amber accent, exactly once.
    rings.push(
      `<circle cx="1010" cy="315" r="112" fill="none" stroke="${identity.incident}" stroke-width="4" opacity="0.95" />`,
    );
  }

  const titleLines = title.split("\n");
  const titleTspans = titleLines
    .map((line, i) => `<tspan x="80" dy="${i === 0 ? 0 : 74}">${escapeXml(line)}</tspan>`)
    .join("");
  const subY = 420 + titleLines.length * 74 - 74;

  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="78%" cy="50%" r="60%">
      <stop offset="0%" stop-color="${identity.signalDeep}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${identity.ink}" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${identity.signal}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${identity.signal}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${identity.ink}"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="60" y="540" width="220" height="3" fill="url(#fade)"/>
  ${rings.join("\n  ")}
  <text x="80" y="120" font-family="IBM Plex Mono" font-size="21" letter-spacing="6" fill="${identity.signal}" opacity="0.9">${escapeXml(kicker)}</text>
  <text x="80" y="205" font-family="Syne" font-size="72" font-weight="800" fill="${identity.bone}">${titleTspans}</text>
  <text x="80" y="${subY}" font-family="IBM Plex Mono" font-size="24" fill="${identity.bone}" opacity="0.62">${escapeXml(truncate(sub))}</text>
  ${tag ? `<text x="80" y="586" font-family="IBM Plex Mono" font-size="19" fill="${identity.incident}" opacity="0.95">${escapeXml(tag)}</text>` : ""}
</svg>`;
}

async function render(name, svg) {
  const file = path.join(outDir, `${name}.png`);
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  console.log("og:", path.relative(root, file));
}

const siteName = "Md Sarfaraz Alam";
const layers = [
  { id: "edge", label: "Edge", detail: "Ingress, CDN, WAF, identity" },
  { id: "network", label: "Network", detail: "VNet, private links, DNS" },
  { id: "cluster", label: "Cluster", detail: "AKS, node pools, autoscaling" },
  { id: "pod", label: "Pod", detail: "Workloads, probes, HPA" },
  { id: "core", label: "Core", detail: "Observability, RCA, release confidence" },
];

// ── Root card ────────────────────────────────────────────────────────────────
await render(
  "og-root",
  cardSvg({
    kicker: "THE CORE · SCROLL-DRIVEN 3D PORTFOLIO",
    title: "Cloud reliability\nwith real\noperations depth.",
    sub: "Edge → Network → Cluster → Pod → Core · WebGPU + TSL",
    tag: siteName,
  }),
);

// ── One card per depth layer ────────────────────────────────────────────────
for (const [index, layer] of layers.entries()) {
  await render(
    `og-layer-${layer.id}`,
    cardSvg({
      kicker: `DEPTH ${String(index + 1).padStart(2, "0")} / ${layer.label.toUpperCase()}`,
      title: `${layer.label}.`,
      sub: layer.detail,
      layerIndex: index,
      tag: siteName,
    }),
  );
}

// ── Blog cards (one per post in the shared content module) ─────────────────
try {
  const data = JSON.parse(readFileSync(path.join(root, "src", "data", "blog-posts.json"), "utf8"));
  const posts = Array.isArray(data) ? data : (data.posts ?? []);
  for (const post of posts) {
    await render(
      `og-blog-${post.slug}`,
      cardSvg({
        kicker: "FIELD NOTES",
        title: post.ogTitle ?? post.title,
        sub: post.description,
        tag: siteName,
      }),
    );
  }
} catch {
  console.log("og: no blog-posts.json yet, skipping blog cards");
}

// A compact square thumb for the share sheet and favicons.
await sharp(Buffer.from(cardSvg({
  kicker: "THE CORE",
  title: "SRE",
  sub: "Azure · AKS · observability",
  tag: siteName,
})))
  .resize(512, 512, { fit: "cover" })
  .png()
  .toFile(THUMB);
console.log("og:", path.relative(root, THUMB));

writeFileSync(
  path.join(outDir, "manifest.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), base: "/og/" }, null, 2),
);
console.log("og: manifest written");
