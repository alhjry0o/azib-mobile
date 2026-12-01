// Pure sanitisation. NO HTML is ever produced or rendered: the renderer draws
// Text nodes only (no WebView, no dangerouslySetInnerHTML).
const DANGEROUS_BLOCK_RE =
  /<\s*(script|iframe|object|embed|style|link|meta|img|svg|video|audio)\b[\s\S]*?(?:<\s*\/\s*\1\s*>|$)/gi;
const ANY_TAG_RE = /<[^>]*>/g;
const EVENT_ATTR_RE = /\bon[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const DANGEROUS_SCHEME_RE = /^\s*(javascript|data|vbscript|file|blob):/i;

/** Removes dangerous elements with their content, then any remaining tag. */
export function stripHtml(input: string): string {
  return input.replace(DANGEROUS_BLOCK_RE, '').replace(ANY_TAG_RE, '').replace(EVENT_ATTR_RE, '');
}

/** Escapes all five HTML-significant characters, including the apostrophe. */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Only http(s) links survive. Everything else is rendered as plain text. */
export function isSafeInlineUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length === 0) return false;
  if (DANGEROUS_SCHEME_RE.test(trimmed)) return false;
  return /^https?:\/\//i.test(trimmed);
}

export function sanitizeMarkdown(input: string): string {
  return stripHtml(input).replace(/\r\n/g, '\n');
}
