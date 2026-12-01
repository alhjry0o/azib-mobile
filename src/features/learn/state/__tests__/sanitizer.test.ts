import { escapeHtml, isSafeInlineUrl, sanitizeMarkdown, stripHtml } from '../sanitizer';

describe('sanitizer never lets HTML through', () => {
  it('removes dangerous elements with their content', () => {
    const input = 'before <script>alert(1)</script> after';
    const out = sanitizeMarkdown(input);
    expect(out).not.toContain('alert');
    expect(out).not.toContain('<script');
    expect(out).toContain('before');
    expect(out).toContain('after');
  });

  it('removes iframe, img, style and svg entirely', () => {
    for (const tag of ['iframe', 'img', 'style', 'svg', 'object', 'embed']) {
      const out = stripHtml(`<${tag} src="x">payload</${tag}>`);
      expect(out).not.toContain(`<${tag}`);
    }
  });

  it('strips event attributes and any remaining tag', () => {
    const out = stripHtml('<b onclick="evil()">bold</b>');
    expect(out).not.toContain('onclick');
    expect(out).not.toContain('<b>');
    expect(out).toContain('bold');
  });

  it('keeps Arabic text intact', () => {
    const arabic = 'نص عربي سليم'; // i18n-allow-arabic
    expect(sanitizeMarkdown(arabic)).toBe(arabic);
  });

  it('escapes the five HTML characters including the apostrophe', () => {
    expect(escapeHtml('&<>"\'')).toBe('&amp;&lt;&gt;&quot;&#39;');
  });

  it('accepts only http(s) inline URLs', () => {
    expect(isSafeInlineUrl('https://example.org/a')).toBe(true);
    expect(isSafeInlineUrl('http://example.org')).toBe(true);
    expect(isSafeInlineUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeInlineUrl('data:text/html;base64,AA')).toBe(false);
    expect(isSafeInlineUrl('file:///etc/passwd')).toBe(false);
    expect(isSafeInlineUrl('   ')).toBe(false);
  });
});
