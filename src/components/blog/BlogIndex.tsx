/**
 * Blog index, rendered on `blog/` (a static page generated at build time).
 *
 * Layout: a statement header, the newest post as a featured card with cover
 * art, then the rest as editorial rows (date rail, title, tags). A `?tag=`
 * query filters the list; the tags index links here per tag.
 *
 * `root` is the relative path back to the site root ("../" here).
 */
import BlogShell from "./BlogShell";
import {
  posts,
  formatPostDate,
  readingMinutes,
  blogHrefAt,
  ogImageAt,
  tagsWithCounts,
} from "@/data/blog";

function activeTag(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("tag");
}

export default function BlogIndex({ root = "../" }: { root?: string }) {
  const tag = activeTag();
  const visible = tag ? posts.filter((post) => post.tags.includes(tag)) : posts;
  const [featured, ...rest] = visible;
  const tagCount = tagsWithCounts().length;

  return (
    <BlogShell root={root}>
      <main className="blog-main" id="top">
        <header className="blog-header">
          <p className="scene-label">Field notes</p>
          <h1 className="blog-title">
            Writing from
            <br />
            <span className="blog-title__muted">production.</span>
          </h1>
          <p className="blog-lede">
            WebGPU rendering, incident response, and the unglamorous work that makes systems calm.
            <span className="blog-lede__count">{posts.length} posts · updated as things ship</span>
          </p>
        </header>

        <div className="blog-filter">
          <a className={`blog-filter__chip${tag ? "" : " is-active"}`} href={blogHrefAt(root)}>
            All
          </a>
          {tag && (
            <span className="blog-filter__chip is-active">
              {tag}
              <a className="blog-filter__clear" href={blogHrefAt(root)} aria-label="Clear tag filter">×</a>
            </span>
          )}
          <a className="blog-filter__all" href={`${blogHrefAt(root)}tags/`}>
            Browse all {tagCount} tags →
          </a>
        </div>

        {visible.length === 0 && (
          <p className="blog-empty">
            No posts tagged “{tag}” yet. <a href={blogHrefAt(root)}>Show all posts</a>
          </p>
        )}

        {featured && (
          <a className="featured-post" href={blogHrefAt(root, featured.slug)}>
            <span className="featured-post__art" aria-hidden="true">
              <img src={ogImageAt(root, featured.slug)} alt="" width={1200} height={630} loading="eager" />
            </span>
            <span className="featured-post__body">
              <span className="post-card__date">
                Latest · {formatPostDate(featured.date)} · {readingMinutes(featured.body)} min read
              </span>
              <span className="featured-post__title">{featured.title}</span>
              <span className="featured-post__desc">{featured.description}</span>
              <span className="featured-post__cta">Read the post <span aria-hidden="true">→</span></span>
            </span>
          </a>
        )}

        <ol className="post-list">
          {rest.map((post) => (
            <li key={post.slug}>
              <a className="post-row" href={blogHrefAt(root, post.slug)}>
                <span className="post-row__rail">
                  <span className="post-row__date">{formatPostDate(post.date)}</span>
                  <span className="post-row__min">{readingMinutes(post.body)} min</span>
                </span>
                <span className="post-row__body">
                  <span className="post-row__title">{post.title}</span>
                  <span className="post-row__desc">{post.description}</span>
                  <span className="post-card__tags">
                    {post.tags.map((entry) => (
                      <i key={entry}>{entry}</i>
                    ))}
                  </span>
                </span>
                <span className="post-row__arrow" aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ol>
      </main>
    </BlogShell>
  );
}
