export const WORDS_PER_MINUTE = 200;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (trimmed.length === 0) return 0;
  return trimmed.split(/\s+/).filter((word) => word.length > 0).length;
}

/** Rounds UP; 0 words ⇒ 0 minutes (no phantom "1 min" on empty content). */
export function readingMinutes(text: string, wordsPerMinute: number = WORDS_PER_MINUTE): number {
  const words = countWords(text);
  if (words === 0) return 0;
  const rate = wordsPerMinute > 0 ? wordsPerMinute : WORDS_PER_MINUTE;
  return Math.max(1, Math.ceil(words / rate));
}
