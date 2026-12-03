// Pure Arabic normalisation. Lives in core so BOTH the provider layer and the
// feature layer can use it without inverting the dependency direction.
// أ إ آ ٱ → ا · ؤ → و · ئ → ي · ة → ه · ى → ي
// Removes tashkeel U+064B–U+0652, U+0670, U+0653–U+065F and tatweel U+0640.
const CHAR_MAP: Readonly<Record<string, string>> = {
  'أ': 'ا', // i18n-allow-arabic
  'إ': 'ا', // i18n-allow-arabic
  'آ': 'ا', // i18n-allow-arabic
  'ٱ': 'ا', // i18n-allow-arabic
  'ؤ': 'و', // i18n-allow-arabic
  'ئ': 'ي', // i18n-allow-arabic
  'ة': 'ه', // i18n-allow-arabic
  'ى': 'ي', // i18n-allow-arabic
};

function isIgnored(code: number): boolean {
  if (code >= 0x064b && code <= 0x0652) return true;
  if (code >= 0x0653 && code <= 0x065f) return true;
  if (code === 0x0670) return true;
  if (code === 0x0640) return true;
  return false;
}

export interface NormalizedText {
  readonly text: string;
  /** map[i] = index in the ORIGINAL string of normalized char i. */
  readonly map: readonly number[];
}

/** Normalises and keeps an index map so highlighting can slice the original. */
export function normalizeWithMap(input: string): NormalizedText {
  const chars: string[] = [];
  const map: number[] = [];
  let pendingSpace = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i] ?? '';
    const code = ch.codePointAt(0) ?? 0;
    if (isIgnored(code)) continue;
    if (/\s/.test(ch)) {
      pendingSpace = chars.length > 0;
      continue;
    }
    if (pendingSpace) {
      chars.push(' ');
      map.push(i);
      pendingSpace = false;
    }
    const mapped = CHAR_MAP[ch] ?? ch.toLowerCase();
    chars.push(mapped);
    map.push(i);
  }
  return Object.freeze({ text: chars.join(''), map: Object.freeze(map) });
}

export function normalizeArabic(input: string): string {
  return normalizeWithMap(input).text;
}

/** True when two strings are equal after normalisation (hamza/ta-marbuta…). */
export function matchesArabic(a: string, b: string): boolean {
  return normalizeArabic(a) === normalizeArabic(b);
}
