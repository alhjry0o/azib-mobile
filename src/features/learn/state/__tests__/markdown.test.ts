import { parseInline, parseMarkdown } from '../markdown';

describe('internal markdown parser produces a pure AST', () => {
  it('parses headings, paragraphs, lists and quotes', () => {
    const blocks = parseMarkdown(
      ['# Title', '', 'A paragraph.', '', '- one', '- two', '', '1. first', '', '> quoted'].join('\n'),
    );
    expect(blocks.map((b) => b.kind)).toEqual([
      'heading',
      'paragraph',
      'list',
      'list',
      'quote',
    ]);
    const heading = blocks[0];
    if (heading?.kind === 'heading') expect(heading.level).toBe(1);
    const unordered = blocks[2];
    if (unordered?.kind === 'list') {
      expect(unordered.ordered).toBe(false);
      expect(unordered.items).toEqual(['one', 'two']);
    }
    const ordered = blocks[3];
    if (ordered?.kind === 'list') expect(ordered.ordered).toBe(true);
  });

  it('clamps heading level to 3 and returns empty for empty input', () => {
    const blocks = parseMarkdown('##### deep');
    expect(blocks[0]?.kind).toBe('heading');
    const first = blocks[0];
    if (first?.kind === 'heading') expect(first.level).toBe(3);
    expect(parseMarkdown('   ')).toEqual([]);
  });

  it('never emits a raw HTML tag in any block text', () => {
    const blocks = parseMarkdown('Safe <script>bad()</script> text');
    const serialized = JSON.stringify(blocks);
    expect(serialized).not.toContain('<script');
    expect(serialized).not.toContain('bad()');
  });

  it('splits bold and italic spans', () => {
    const spans = parseInline('plain **bold** and *italic*');
    expect(spans.map((s) => s.text)).toEqual(['plain ', 'bold', ' and ', 'italic']);
    expect(spans[1]?.bold).toBe(true);
    expect(spans[3]?.italic).toBe(true);
  });

  it('keeps safe links and neutralises unsafe ones to plain text', () => {
    const safe = parseInline('[docs](https://example.org)');
    expect(safe[0]?.href).toBe('https://example.org');
    const unsafe = parseInline('[click](javascript:alert(1))');
    expect(unsafe[0]?.text).toBe('click');
    expect(unsafe[0]?.href).toBeNull();
  });
});
