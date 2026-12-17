/**
 * Shared frame for the static blog pages: sticky nav, ambient backdrop, and
 * footer, so `blog/` reads as part of the site instead of a bare document.
 * Post pages additionally mount the reading-progress bar.
 *
 * `root` is the relative path back to the site root from the current page
 * ("../" on the blog index, "../../" on posts and tags), so links work on any
 * host without a <base> tag.
 */
import type { ReactNode } from "react";
import { blogHrefAt, rssHrefAt } from "@/data/blog";

interface BlogShellProps {
  root: string;
  readingProgress?: boolean;
  children: ReactNode;
}

export default function BlogShell({ root, readingProgress = false, children }: BlogShellProps) {
  return (
    <div className="blog-shell">
      {readingProgress && <div className="reading-progress" id="reading-progress" aria-hidden="true" />}

      <header className="blog-nav">
        <a className="blog-nav__mark" href={root} aria-label="Md Sarfaraz Alam, back to the portfolio">
          <span className="blog-nav__monogram" aria-hidden="true">MS</span>
          <span className="blog-nav__who">
            <strong>Md Sarfaraz Alam</strong>
            <small>Site Reliability Engineer</small>
          </span>
        </a>
        <nav className="blog-nav__links" aria-label="Primary">
          <span className="blog-nav__sections">
            <a href={`${root}#story`}>Story</a>
            <a href={`${root}#work`}>Work</a>
            <a href={`${root}#contact`}>Contact</a>
          </span>
          <a className="is-active" href={blogHrefAt(root)}>Blog</a>
          <a href={`${blogHrefAt(root)}tags/`}>Tags</a>
          <a href={rssHrefAt(root)}>RSS</a>
        </nav>
      </header>

      {children}

      <footer className="blog-footer">
        <p className="blog-footer__note">
          &copy; {new Date().getFullYear()} Md Sarfaraz Alam · The Core
        </p>
        <div className="blog-footer__links">
          <a href="https://github.com/mdsarfarazalam840" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="mailto:md.sarfarazalam840@gmail.com">Email</a>
          <a href="https://www.linkedin.com/in/mdsarfarazalam840/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={rssHrefAt(root)}>RSS</a>
        </div>
      </footer>
    </div>
  );
}
