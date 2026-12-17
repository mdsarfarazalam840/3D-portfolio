/**
 * Inline markdown-ish renderer for blog bodies.
 *
 * The posts are authored by me in a deliberately small subset: headings (##),
 * paragraphs, fenced code, inline code, bold, italics, and simple lists. This
 * renders exactly that subset safely (no HTML injection) instead of pulling in
 * a full markdown dependency.
 */
import type { ReactNode } from "react";
import { highlightCode } from "./highlight";

type Block =
  | { type: "h"; level: 2 | 3; text: string }
  | { type: "p"; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "list"; items: string[] };

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let code: { lang: string; lines: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: "p", text: paragraph.join(" ") });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      blocks.push({ type: "list", items: list });
      list = [];
    }
  };

  for (const line of lines) {
    const fence = line.match(/^```(\w*)/);
    if (code) {
      if (fence) {
        blocks.push({ type: "code", lang: code.lang, code: code.lines.join("\n") });
        code = null;
      } else {
        code.lines.push(line);
      }
      continue;
    }
    if (fence) {
      flushParagraph();
      flushList();
      code = { lang: fence[1] || "text", lines: [] };
      continue;
    }
    const heading = line.match(/^(#{2,3})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h", level: heading[1].length === 2 ? 2 : 3, text: heading[2] });
      continue;
    }
    const bullet = line.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      flushParagraph();
      list.push(bullet[1]);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }
    paragraph.push(line.trim());
  }
  flushParagraph();
  flushList();
  return blocks;
}

/** Inline formatting: `code`, **bold**, *italic*. */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const token = match[0];
    const key = `${keyPrefix}-${index++}`;
    if (token.startsWith("`")) {
      out.push(<code key={key}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("**")) {
      out.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else {
      out.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    last = match.index + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function MarkdownBody({ markdown }: { markdown: string }) {
  const blocks = parseBlocks(markdown);
  return (
    <div className="post-body">
      {blocks.map((block, index) => {
        const key = `b-${index}`;
        switch (block.type) {
          case "h":
            return block.level === 2 ? <h2 key={key}>{block.text}</h2> : <h3 key={key}>{block.text}</h3>;
          case "p":
            return <p key={key}>{renderInline(block.text, key)}</p>;
          case "code":
            return (
              <pre key={key} className="post-code" data-lang={block.lang}>
                <code>
                  {highlightCode(block.code, block.lang).map((token, i) =>
                    token.cls ? (
                      <span key={i} className={token.cls}>
                        {token.text}
                      </span>
                    ) : (
                      token.text
                    ),
                  )}
                </code>
              </pre>
            );
          case "list":
            return (
              <ul key={key}>
                {block.items.map((item, i) => (
                  <li key={`${key}-${i}`}>{renderInline(item, `${key}-${i}`)}</li>
                ))}
              </ul>
            );
        }
      })}
    </div>
  );
}
