import { normalizeArabic, normalizeWithMap } from './normalize-arabic';

export interface HighlightSegment {
  readonly text: string;
  readonly match: boolean;
}

/**
 * Slices the ORIGINAL text so RTL shaping and diacritics are preserved.
 * Matching happens on the normalised form; indices are mapped back.
 */
export function highlightSegments(
  text: string,
  query: string,
): readonly HighlightSegment[] {
  const needle = normalizeArabic(query);
  if (needle.length === 0 || text.length === 0) {
    return Object.freeze([{ text, match: false }]);
  }
  const { text: normalized, map } = normalizeWithMap(text);
  const ranges: { start: number; end: number }[] = [];
  let cursor = 0;
  for (;;) {
    const found = normalized.indexOf(needle, cursor);
    if (found === -1) break;
    const lastIndex = found + needle.length - 1;
    const start = map[found];
    const lastOriginal = map[lastIndex];
    if (start === undefined || lastOriginal === undefined) break;
    ranges.push({ start, end: lastOriginal + 1 });
    cursor = found + needle.length;
  }
  if (ranges.length === 0) return Object.freeze([{ text, match: false }]);

  const segments: HighlightSegment[] = [];
  let position = 0;
  for (const range of ranges) {
    if (range.start > position) {
      segments.push({ text: text.slice(position, range.start), match: false });
    }
    segments.push({ text: text.slice(range.start, range.end), match: true });
    position = range.end;
  }
  if (position < text.length) {
    segments.push({ text: text.slice(position), match: false });
  }
  return Object.freeze(segments.filter((segment) => segment.text.length > 0));
}
