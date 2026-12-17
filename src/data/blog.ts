import blogData from "@/data/blog-posts.json";

export interface BlogPost {
  slug: string;
  title: string;
  ogTitle?: string;
  description: string;
  date: string;
  tags: string[];
  body: string;
}

export const site = blogData.site;

/** All posts, newest first. */
export const posts: BlogPost[] = [...(blogData.posts as BlogPost[])].sort(
  (a, b) => Date.parse(b.date) - Date.parse(a.date),
);

export function getPost(slug: string): BlogPost | undefined {
  return posts.find((post) => post.slug === slug);
}

/** Every tag with how many posts carry it, most used first. */
export function tagsWithCounts(): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function formatPostDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function readingMinutes(body: string): number {
  return Math.max(1, Math.round(body.split(/\s+/).length / 220));
}

/** Absolute URL for a path, honoring the deployed base. */
export function absoluteUrl(pathname: string): string {
  const base = site.url.endsWith("/") ? site.url : `${site.url}/`;
  return new URL(pathname.replace(/^\/+/, ""), base).toString();
}

/**
 * The site root, resolved from a <base> tag (blog pages emit one) or from
 * document.baseURI. Needed because blog pages render at nested URLs, and
 * resolving a root-relative link against baseURI would duplicate the prefix.
 */
export function siteRoot(): string {
  if (typeof document === "undefined") return "/";
  const base = document.querySelector("base[href]")?.getAttribute("href");
  return base ? new URL(base, document.baseURI).toString() : document.baseURI;
}

/** The OG image path for a route, or the root card. */
export function ogImageFor(slug?: string | null): string {
  return slug ? `og/og-blog-${slug}.png` : `og/og-root.png`;
}

/** Absolute OG image URL, resolved against the site root. */
export function ogImageUrl(slug?: string | null): string {
  if (typeof document === "undefined") return ogImageFor(slug);
  return new URL(ogImageFor(slug), siteRoot()).toString();
}

/** Relative-safe link to the static blog pages generated at build time. */
export function blogHref(slug?: string): string {
  const pathname = `blog/${slug ? `${slug}/` : ""}`;
  if (typeof document === "undefined") return pathname;
  return new URL(pathname, siteRoot()).toString();
}

export function rssHref(): string {
  if (typeof document === "undefined") return "rss.xml";
  return new URL("rss.xml", siteRoot()).toString();
}

/** Link back to the portfolio root, SSR-safe. */
export function homeHref(): string {
  if (typeof document === "undefined") return "";
  return siteRoot();
}

// ── Depth-aware helpers for the static blog pages ──────────────────────────
// Blog pages live at blog/, blog/tags/ and blog/<slug>/, so every link is
// prefixed with a relative root ("../" or "../../"). Relative links work
// identically on a local preview and on GitHub Pages, with no <base> tag.

export function blogHrefAt(root: string, slug?: string): string {
  return `${root}blog/${slug ? `${slug}/` : ""}`;
}

export function rssHrefAt(root: string): string {
  return `${root}rss.xml`;
}

export function ogImageAt(root: string, slug?: string | null): string {
  return `${root}og/${slug ? `og-blog-${slug}` : "og-root"}.png`;
}
