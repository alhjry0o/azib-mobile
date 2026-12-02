import { matchesArabic, normalizeArabic, normalizeWithMap } from '../normalize-arabic';

describe('Arabic normalisation', () => {
  it('unifies hamza forms of alef', () => {
    const forms = ['أحمد', 'إحمد', 'آحمد', 'ٱحمد']; // i18n-allow-arabic
    const normalized = forms.map(normalizeArabic);
    expect(new Set(normalized).size).toBe(1);
    expect(normalized[0]).toBe('احمد'); // i18n-allow-arabic
  });

  it('unifies ta-marbuta and alef-maqsura', () => {
    expect(matchesArabic('فاطمة', 'فاطمه')).toBe(true); // i18n-allow-arabic
    expect(matchesArabic('يحيى', 'يحيي')).toBe(true); // i18n-allow-arabic
    expect(matchesArabic('مؤسسة', 'موسسه')).toBe(true); // i18n-allow-arabic
    expect(matchesArabic('مئن', 'مين')).toBe(true); // i18n-allow-arabic
  });

  it('removes tashkeel, superscript alef and tatweel', () => {
    expect(normalizeArabic('مُحَمَّد')).toBe(normalizeArabic('محمد')); // i18n-allow-arabic
    expect(normalizeArabic('هٰذا')).toBe(normalizeArabic('هذا')); // i18n-allow-arabic
    expect(normalizeArabic('مــــحمد')).toBe(normalizeArabic('محمد')); // i18n-allow-arabic
  });

  it('collapses whitespace and lowercases Latin', () => {
    expect(normalizeArabic('  Wedding   Hall  ')).toBe('wedding hall');
    expect(normalizeArabic('')).toBe('');
    expect(normalizeArabic('   ')).toBe('');
  });

  it('keeps an index map back to the original string', () => {
    const original = 'مُحَمَّد'; // i18n-allow-arabic
    const { text, map } = normalizeWithMap(original);
    expect(text.length).toBe(map.length);
    for (const index of map) {
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(original.length);
    }
  });
});
