/**
 * Static site generator for the SEO surface.
 *
 * Runs after `vite build` (wired into `npm run build`) and writes into dist/:
 *   - blog/index.html and blog/<slug>/index.html   pre-rendered blog pages
 *   - blog/tags/index.html                        all-topics page
 *   - rss.xml, sitemap.xml, robots.txt
 *   - og/*.png share cards (copied from public/og)
 *   - index.html gets an SEO head injected
 *
 * All asset links are RELATIVE (e.g. "../assets/x.css" from blog/, "../../rss.xml"
 * from a post), so the pages work on any host including GitHub Pages and local
 * preview servers, with no <base> tag.
 *
 * The blog components are shared TypeScript/TSX from src/, so this script
 * transpiles them on demand (via the typescript devDependency) into a cache
 * directory, imports them, and renders with a document shim (baseURI only,
 * no <base> query).
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const dist = path.join(root, "dist");
const cacheDir = path.join(root, "node_modules", ".cache", "ssg");
const srcDir = path.join(root, "src");

const data = JSON.parse(readFileSync(path.join(srcDir, "data", "blog-posts.json"), "utf8"));
const site = data.site;
const posts = [...data.posts].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
const siteUrl = site.url.endsWith("/") ? site.url : `${site.url}/`;
const url = (p) => new URL(String(p).replace(/^\/+/, ""), siteUrl).toString();

if (!existsSync(dist)) {
  console.error("generate-site: dist/ is missing. Run `vite build` first.");
  process.exit(1);
}
mkdirSync(cacheDir, { recursive: true });

// ── On-demand ESM loader for the shared blog components ─────────────────────
const flatName = (absPath) => absPath.replace(root, "").replace(/^[\\/]/, "").replace(/[\\/]/g, "_");
const emitted = new Set();
const isJson = (p) => p.endsWith(".json");

function resolveSource(specifier, fromDir) {
  let base;
  if (specifier.startsWith("@/")) base = path.join(srcDir, specifier.slice(2));
  else if (specifier.startsWith(".")) base = path.resolve(fromDir, specifier);
  else return null;
  const candidates = [base, `${base}.tsx`, `${base}.ts`, `${base}.json`, path.join(base, "index.tsx")];
  return candidates.find((candidate) => existsSync(candidate) && !candidate.endsWith(path.sep));
}

function emitModule(absPath, seen = emitted) {
  const outPath = path.join(cacheDir, `${flatName(absPath)}.mjs`);
  if (seen.has(outPath)) return outPath;
  seen.add(outPath);

  const source = readFileSync(absPath, "utf8");
  let code;
  if (isJson(absPath)) {
    code = `export default ${source};`;
  } else {
    code = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
      },
      fileName: absPath,
    }).outputText;
  }

  code = code.replace(
    /(from\s+["'])([^"']+)(["'])/g,
    (whole, pre, specifier, post) => {
      const resolved = resolveSource(specifier, path.dirname(absPath));
      if (!resolved) return whole;
      const depOut = emitModule(resolved, seen);
      return `${pre}./${path.basename(depOut)}${post}`;
    },
  );

  writeFileSync(outPath, code);
  return outPath;
}

async function loadComponent(absPath) {
  const out = emitModule(absPath);
  return import(pathToFileURL(out).href);
}

// Render with a document shim (baseURI only, no <base> lookup).
async function renderPage(componentPath, props, pageUrl) {
  const mod = await loadComponent(componentPath);
  globalThis.document = { baseURI: pageUrl };
  try {
    return renderToStaticMarkup(createElement(mod.default, props));
  } finally {
    delete globalThis.document;
  }
}

// ── HTML helpers ────────────────────────────────────────────────────────────
const escapeHtml = (s) =>
  String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&#39;", '"': "&quot;" })[c]);

// cssLinks(root) -> stylesheet URLs relative to the current page depth.
const cssLinks = (root) => {
  const assetsDir = path.join(dist, "assets");
  if (!existsSync(assetsDir)) return "";
  return readdirSync(assetsDir)
    .filter((file) => file.endsWith(".css"))
    .map((file) => `<link rel="stylesheet" href="${root}assets/${file}" />`)
    .join("\n    ");
};

const favicon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='18' fill='%23060d19'/%3E%3Ccircle cx='32' cy='32' r='17' fill='none' stroke='%238deaff' stroke-width='3'/%3E%3Ccircle cx='32' cy='32' r='7' fill='%23ffb27c'/%3E%3C/svg%3E";

function shell({ title, description, canonical, image, jsonLd, ogType = "website", body, root }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="${ogType}" />
    <meta property="og:site_name" content="${escapeHtml(site.name)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${image}" />
    <link rel="icon" href="${favicon}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@300;400;500;600;700&family=Syne:wght@500;600;700;800&display=swap" rel="stylesheet" />
    ${cssLinks(root)}
    <script type="module" src="${root}blog-assets/blog-entry.js"></script>
    <link rel="alternate" type="application/rss+xml" title="${escapeHtml(site.name)} · Field notes" href="${root}rss.xml" />
    ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
  </head>
  <body>
    <div id="root">${body}</div>
  </body>
</html>
`;
}

const personSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.author,
  jobTitle: "Site Reliability Engineer",
  url: siteUrl,
  email: `mailto:${site.email}`,
  sameAs: [`https://github.com/${site.github}`, "https://www.linkedin.com/in/mdsarfarazalam840/"],
});

function writePage(relativeDir, html) {
  const dir = path.join(dist, relativeDir);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "index.html"), html);
  console.log("wrote:", path.relative(dist, path.join(dir, "index.html")).replaceAll("\\", "/"));
}

// ── Blog index (blog/, root = "../") ────────────────────────────────────────
{
  const canonical = url("blog/");
  const body = await renderPage(path.join(srcDir, "components", "blog", "BlogIndex.tsx"), { root: "../" }, canonical);
  writePage(
    "blog",
    shell({
      title: `Field notes · ${site.name}`,
      description: "WebGPU rendering, incident response, and platform notes from production.",
      canonical,
      image: url("og/og-root.png"),
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: `Field notes · ${site.name}`,
        url: canonical,
        author: personSchema(),
        blogPost: posts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          datePublished: post.date,
          url: url(`blog/${post.slug}/`),
        })),
      },
      body,
      root: "../",
    }),
  );
}

// ── Tags index (blog/tags/, root = "../../") ─────────────────────────────────
{
  const canonical = url("blog/tags/");
  const body = await renderPage(path.join(srcDir, "components", "blog", "BlogTags.tsx"), { root: "../../" }, canonical);
  writePage(
    path.join("blog", "tags"),
    shell({
      title: `All topics · ${site.name}`,
      description: "Every tag across the field notes: WebGPU, incident response, Azure, SRE and more.",
      canonical,
      image: url("og/og-root.png"),
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `All topics · ${site.name}`,
        url: canonical,
        isPartOf: { "@type": "Blog", name: `Field notes · ${site.name}`, url: url("blog/") },
      },
      body,
      root: "../../",
    }),
  );
}

// ── Posts (blog/<slug>/, root = "../../") ───────────────────────────────────
for (const post of posts) {
  const canonical = url(`blog/${post.slug}/`);
  const body = await renderPage(
    path.join(srcDir, "components", "blog", "BlogPostPage.tsx"),
    { slug: post.slug, root: "../../" },
    canonical,
  );
  writePage(
    path.join("blog", post.slug),
    shell({
      title: `${post.title} · ${site.name}`,
      description: post.description,
      canonical,
      image: url(`og/og-blog-${post.slug}.png`),
      ogType: "article",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.date,
        url: canonical,
        image: url(`og/og-blog-${post.slug}.png`),
        keywords: post.tags.join(", "),
        author: personSchema(),
        publisher: personSchema(),
        mainEntityOfPage: canonical,
      },
      body,
      root: "../../",
    }),
  );
}

// ── RSS ─────────────────────────────────────────────────────────────────────
{
  const items = posts
    .map(
      (post) => `    <item>
      <title>${escapeHtml(post.title)}</title>
      <link>${url(`blog/${post.slug}/`)}</link>
      <guid isPermaLink="true">${url(`blog/${post.slug}/`)}</guid>
      <description>${escapeHtml(post.description)}</description>
      <pubDate>${new Date(`${post.date}T08:00:00Z`).toUTCString()}</pubDate>
${post.tags.map((tag) => `      <category>${escapeHtml(tag)}</category>`).join("\n")}
    </item>`,
    )
    .join("\n");
  writeFileSync(
    path.join(dist, "rss.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeHtml(site.name)} · Field notes</title>
    <link>${url("blog/")}</link>
    <description>${escapeHtml(site.description)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${url("rss.xml")}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`,
  );
  console.log("wrote: rss.xml");
}

// ── Sitemap ────────────────────────────────────────────────────────────────
{
  const entries = [
    { loc: siteUrl, lastmod: new Date().toISOString().slice(0, 10), priority: "1.0" },
    { loc: url("blog/"), lastmod: posts[0]?.date ?? "", priority: "0.8" },
    { loc: url("blog/tags/"), lastmod: posts[0]?.date ?? "", priority: "0.6" },
    ...posts.map((post) => ({ loc: url(`blog/${post.slug}/`), lastmod: post.date, priority: "0.7" })),
  ];
  writeFileSync(
    path.join(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) =>
      `  <url><loc>${entry.loc}</loc>${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ""}<priority>${entry.priority}</priority></url>`,
  )
  .join("\n")}
</urlset>
`,
  );
  console.log("wrote: sitemap.xml");
}

// ── Robots ─────────────────────────────────────────────────────────────────
writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${url("sitemap.xml")}\n`);
console.log("wrote: robots.txt");

// ── Share cards ────────────────────────────────────────────────────────────
{
  const ogSource = path.join(root, "public", "og");
  if (existsSync(ogSource)) {
    const ogTarget = path.join(dist, "og");
    mkdirSync(ogTarget, { recursive: true });
    for (const file of readdirSync(ogSource)) {
      copyFileSync(path.join(ogSource, file), path.join(ogTarget, file));
    }
    console.log("copied: og/ share cards");
  }
}

// ── Blog runtime ───────────────────────────────────────────────────────────
{
  emitModule(path.join(srcDir, "blog-entry.ts"));
  const entryFile = readdirSync(cacheDir).find((file) => file.startsWith("src_blog-entry"));
  if (entryFile) {
    mkdirSync(path.join(dist, "blog-assets"), { recursive: true });
    // .js, not .mjs: every static host serves JS with a JavaScript MIME type,
    // while .mjs often falls through to application/octet-stream and browsers
    // refuse it for module scripts.
    copyFileSync(path.join(cacheDir, entryFile), path.join(dist, "blog-assets", "blog-entry.js"));
    console.log("wrote: blog-assets/blog-entry.js");
  }
}

// ── SEO head + JSON-LD on the portfolio page ───────────────────────────────
{
  const indexPath = path.join(dist, "index.html");
  let html = readFileSync(indexPath, "utf8");
  const portfolioJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      personSchema(),
      { "@type": "WebSite", name: site.name, url: siteUrl, author: { "@type": "Person", name: site.author } },
    ],
  };
  const ogRoot = url("og/og-root.png");
  const head = `    <link rel="canonical" href="${siteUrl}" />
    <meta property="og:url" content="${siteUrl}" />
    <meta property="og:site_name" content="${escapeHtml(site.name)}" />
    <meta property="og:image" content="${ogRoot}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Md Sarfaraz Alam | The Core" />
    <meta name="twitter:description" content="Scroll-driven 3D portfolio: descend through the Azure reliability stack in WebGPU." />
    <meta name="twitter:image" content="${ogRoot}" />
    <link rel="alternate" type="application/rss+xml" title="${escapeHtml(site.name)} · Field notes" href="${url("rss.xml")}" />
    <script type="application/ld+json">${JSON.stringify(portfolioJsonLd)}</script>
`;
  if (html.includes("application/ld+json")) {
    console.log("skipped: index.html already carries JSON-LD");
  } else {
    html = html.replace("</head>", `${head}  </head>`);
    writeFileSync(indexPath, html);
    console.log("injected: SEO head into index.html");
  }
}

console.log("static site generation complete");
