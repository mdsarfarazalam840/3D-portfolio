/**
 * A single blog post, rendered on `blog/<slug>/` (static page per post).
 * `root` is the relative path back to the site root ("../../" here).
 */
import BlogShell from "./BlogShell";
import { MarkdownBody } from "./MarkdownBody";
import { getPost, posts, formatPostDate, readingMinutes, blogHrefAt } from "@/data/blog";

export default function BlogPostPage({ slug, root = "../../" }: { slug: string; root?: string }) {
  const post = getPost(slug);

  if (!post) {
    return (
      <BlogShell root={root}>
        <main className="blog-main" id="top">
          <header className="blog-header">
            <p className="scene-label">404</p>
            <h1 className="blog-title">Post not found.</h1>
          </header>
          <p className="blog-back">
            <a href={blogHrefAt(root)}>← All field notes</a>
          </p>
        </main>
      </BlogShell>
    );
  }

  const index = posts.findIndex((entry) => entry.slug === post.slug);
  // posts are newest-first: "newer" is the previous item, "older" the next one.
  const newer = posts[index - 1];
  const older = posts[index + 1];

  return (
    <BlogShell root={root} readingProgress>
      <main className="blog-main post-main" id="top">
        <article>
          <header className="blog-header post-header">
            <p className="post-meta">
              {formatPostDate(post.date)}
              <span aria-hidden="true">·</span>
              {readingMinutes(post.body)} min read
              <span aria-hidden="true">·</span>
              <span className="post-meta__tag">{post.tags[0]}</span>
            </p>
            <h1 className="blog-title post-title">{post.title}</h1>
            <p className="blog-lede">{post.description}</p>
            <span className="post-card__tags">
              {post.tags.map((tag) => (
                <i key={tag}>{tag}</i>
              ))}
            </span>
          </header>

          <MarkdownBody markdown={post.body} />

          <footer className="post-footer">
            <p className="post-footer__sig">
              Written by <strong>Md Sarfaraz Alam</strong> · Site Reliability Engineer
            </p>
            <p className="blog-back">
              <a href={blogHrefAt(root)}>← All field notes</a>
            </p>

            <nav className="post-pager" aria-label="More posts">
              {newer && (
                <a className="post-pager__link" href={blogHrefAt(root, newer.slug)}>
                  <span className="post-pager__dir">Newer</span>
                  <span className="post-pager__title">{newer.title}</span>
                </a>
              )}
              {older && (
                <a className="post-pager__link post-pager__link--next" href={blogHrefAt(root, older.slug)}>
                  <span className="post-pager__dir">Older</span>
                  <span className="post-pager__title">{older.title}</span>
                </a>
              )}
            </nav>
          </footer>
        </article>
      </main>
    </BlogShell>
  );
}
