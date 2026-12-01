// Minimal internal Markdown parser. Produces a PURE AST — the UI renders it
// with Text components only. No dependency, no HTML output, no WebView.
import { isSafeInlineUrl, sanitizeMarkdown } from './sanitizer';

export type MarkdownBlock =
  | { readonly kind: 'heading'; readonly level: 1 | 2 | 3; readonly text: string }
  | { readonly kind: 'paragraph'; readonly text: string }
  | { readonly kind: 'list'; readonly ordered: boolean; readonly items: readonly string[] }
  | { readonly kind: 'quote'; readonly text: string };

export interface InlineSpan {
  readonly text: string;
  readonly bold: boolean;
  readonly italic: boolean;
  /** null when the link was unsafe and must render as plain text. */
  readonly href: string | null;
}

const HEADING_RE = /^(#{1,6})\s+(.*)$/;
const UL_RE = /^[-*]\s+(.*)$/;
const OL_RE = /^\d+\.\s+(.*)$/;
const QUOTE_RE = /^>\s?(.*)$/;

export function parseMarkdown(input: string): readonly MarkdownBlock[] {
  const lines = sanitizeMarkdown(input).split('\n');
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];
  let listItems: string[] = [];
  let listOrdered = false;

  const flushParagraph = (): void => {
    if (paragraph.length === 0) return;
    blocks.push({ kind: 'paragraph', text: paragraph.join(' ').trim() });
    paragraph = [];
  };
  const flushList = (): void => {
    if (listItems.length === 0) return;
    blocks.push({ kind: 'list', ordered: listOrdered, items: Object.freeze([...listItems]) });
    listItems = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (line.length === 0) {
      flushParagraph();
      flushList();
      continue;
    }
    const heading = HEADING_RE.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      const level = Math.min(3, (heading[1] ?? '#').length) as 1 | 2 | 3;
      blocks.push({ kind: 'heading', level, text: (heading[2] ?? '').trim() });
      continue;
    }
    const quote = QUOTE_RE.exec(line);
    if (quote) {
      flushParagraph();
      flushList();
      blocks.push({ kind: 'quote', text: (quote[1] ?? '').trim() });
      continue;
    }
    const ul = UL_RE.exec(line);
    const ol = OL_RE.exec(line);
    if (ul ?? ol) {
      flushParagraph();
      const ordered = ol !== null;
      if (listItems.length > 0 && listOrdered !== ordered) flushList();
      listOrdered = ordered;
      listItems.push(((ul?.[1] ?? ol?.[1]) ?? '').trim());
      continue;
    }
    flushList();
    paragraph.push(line);
  }
  flushParagraph();
  flushList();
  return Object.freeze(blocks);
}

const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Splits a line into bold/italic/link spans. Unsafe links become plain text. */
export function parseInline(text: string): readonly InlineSpan[] {
  const spans: InlineSpan[] = [];
  let cursor = 0;
  LINK_RE.lastIndex = 0;
  let match = LINK_RE.exec(text);
  while (match !== null) {
    if (match.index > cursor) {
      spans.push(...emphasisSpans(text.slice(cursor, match.index), null));
    }
    const label = match[1] ?? '';
    const url = match[2] ?? '';
    spans.push(...emphasisSpans(label, isSafeInlineUrl(url) ? url : null));
    cursor = match.index + match[0].length;
    match = LINK_RE.exec(text);
  }
  if (cursor < text.length) spans.push(...emphasisSpans(text.slice(cursor), null));
  return Object.freeze(spans.filter((span) => span.text.length > 0));
}

function emphasisSpans(text: string, href: string | null): InlineSpan[] {
  const out: InlineSpan[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let cursor = 0;
  let match = re.exec(text);
  while (match !== null) {
    if (match.index > cursor) {
      out.push({ text: text.slice(cursor, match.index), bold: false, italic: false, href });
    }
    if (match[2] !== undefined) {
      out.push({ text: match[2], bold: true, italic: false, href });
    } else {
      out.push({ text: match[3] ?? '', bold: false, italic: true, href });
    }
    cursor = match.index + match[0].length;
    match = re.exec(text);
  }
  if (cursor < text.length) {
    out.push({ text: text.slice(cursor), bold: false, italic: false, href });
  }
  return out;
}
