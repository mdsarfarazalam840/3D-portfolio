/**
 * Tags index, rendered on `blog/tags/` (static page generated at build time).
 * Every tag links back to the blog index filtered by that tag (`blog/?tag=`).
 * `root` is the relative path back to the site root ("../../" here).
 */
import BlogShell from "./BlogShell";
import { tagsWithCounts, blogHrefAt } from "@/data/blog";

export default function BlogTags({ root = "../../" }: { root?: string }) {
  const tags = tagsWithCounts();

  return (
    <BlogShell root={root}>
      <main className="blog-main" id="top">
        <header className="blog-header">
          <p className="scene-label">Index</p>
          <h1 className="blog-title">
            All
            <br />
            <span className="blog-title__muted">topics.</span>
          </h1>
          <p className="blog-lede">
            {tags.length} tags across the field notes.
            <a className="blog-lede__link" href={blogHrefAt(root)}>← Back to the posts</a>
          </p>
        </header>

        <ul className="tag-cloud">
          {tags.map(({ tag, count }) => (
            <li key={tag}>
              <a className="tag-chip" href={`${blogHrefAt(root)}?tag=${encodeURIComponent(tag)}`}>
                <span className="tag-chip__name">{tag}</span>
                <span className="tag-chip__count">{count}</span>
              </a>
            </li>
          ))}
        </ul>
      </main>
    </BlogShell>
  );
}
