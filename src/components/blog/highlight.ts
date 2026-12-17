/**
 * Minimal, dependency-free syntax highlighter for the blog code blocks.
 *
 * Produces a flat token stream (text + optional class) for the languages the
 * posts actually use: TS/JS, CSS, and JSON. Anything else renders as plain
 * text. Coloring lives in styles.css (`.tok-*`), so the palette stays in the
 * design system.
 */
export type Token = { text: string; cls?: string };

const SCRIPT_KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "while", "do", "switch", "case",
  "break", "continue", "import", "from", "export", "default", "as", "async", "await", "new", "class",
  "extends", "implements", "interface", "type", "enum", "typeof", "instanceof", "in", "of", "throw",
  "try", "catch", "finally", "yield", "void", "delete", "null", "undefined", "true", "false", "this",
  "super", "static", "readonly", "public", "private", "protected", "satisfies", "keyof", "infer",
]);

function scriptTokens(code: string): Token[] {
  const tokens: Token[] = [];
  const pattern =
    /\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`\\])*`|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(code))) {
    if (match.index > last) tokens.push({ text: code.slice(last, match.index) });
    const text = match[0];
    let cls: string | undefined;
    if (text.startsWith("//") || text.startsWith("/*")) cls = "tok-comment";
    else if (/^["'`]/.test(text)) cls = "tok-string";
    else if (/^\d/.test(text)) cls = "tok-number";
    else if (SCRIPT_KEYWORDS.has(text)) cls = "tok-keyword";
    else if (code[match.index + text.length] === "(") cls = "tok-fn";
    else if (/^[A-Z]/.test(text)) cls = "tok-type";
    tokens.push(cls ? { text, cls } : { text });
    last = pattern.lastIndex;
  }
  if (last < code.length) tokens.push({ text: code.slice(last) });
  return tokens;
}

function cssTokens(code: string): Token[] {
  const tokens: Token[] = [];
  const pattern =
    /\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|#[0-9a-fA-F]{3,8}\b|@[\w-]+|\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|vmin|vmax|s|ms|%|fr|deg)?\b|--?[\w-]+(?=\s*:)|[\w-]+(?=\s*\()|[.#][\w-]+/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(code))) {
    if (match.index > last) tokens.push({ text: code.slice(last, match.index) });
    const text = match[0];
    let cls: string | undefined;
    if (text.startsWith("/*")) cls = "tok-comment";
    else if (/^["']/.test(text)) cls = "tok-string";
    else if (text.startsWith("@")) cls = "tok-keyword";
    else if (text.startsWith("#") || /^\d/.test(text)) cls = "tok-number";
    else if (text.startsWith(".") || text.startsWith("#")) cls = "tok-type";
    else if (code.slice(pattern.lastIndex).match(/^\s*:/)) cls = "tok-prop";
    else cls = "tok-fn";
    tokens.push(cls ? { text, cls } : { text });
    last = pattern.lastIndex;
  }
  if (last < code.length) tokens.push({ text: code.slice(last) });
  return tokens;
}

function jsonTokens(code: string): Token[] {
  const tokens: Token[] = [];
  const pattern = /"(?:\\[\s\S]|[^"\\])*"|\b\d+(?:\.\d+)?\b|\btrue\b|\bfalse\b|\bnull\b/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(code))) {
    if (match.index > last) tokens.push({ text: code.slice(last, match.index) });
    const text = match[0];
    let cls: string | undefined;
    if (text.startsWith('"')) cls = /^\s*:/.test(code.slice(pattern.lastIndex)) ? "tok-prop" : "tok-string";
    else if (/^\d/.test(text)) cls = "tok-number";
    else cls = "tok-keyword";
    tokens.push(cls ? { text, cls } : { text });
    last = pattern.lastIndex;
  }
  if (last < code.length) tokens.push({ text: code.slice(last) });
  return tokens;
}

export function highlightCode(code: string, lang: string): Token[] {
  const normalized = lang.toLowerCase();
  if (["ts", "tsx", "js", "jsx", "typescript", "javascript", "mjs"].includes(normalized)) return scriptTokens(code);
  if (normalized === "css") return cssTokens(code);
  if (normalized === "json") return jsonTokens(code);
  return [{ text: code }];
}
