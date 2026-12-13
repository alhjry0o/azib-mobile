interface Violation {
  readonly kind: string;
  readonly path: string;
}
interface VendorModule {
  normalizePath(value: string): string;
  sha256(text: string): string;
  toVendorContent(source: string): string;
  tagMatchesVersion(tag: string, version: string): boolean;
  buildManifest(input: {
    version: string;
    tag: string;
    commit: string;
    source: string;
    files: readonly { path: string; content: string }[];
  }): { version: string; tag: string; files: Record<string, string> };
  diffManifest(
    manifest: unknown,
    files: readonly { path: string; content: string }[],
  ): Violation[];
}

// CommonJS guard, no side effects on require (CLI runs only when invoked directly).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const guard = require('../../../scripts/check-contracts-vendor.cjs') as VendorModule;

const FILES = [
  { path: 'index.js', content: 'export const a = 1;' },
  { path: 'enums/index.js', content: 'export const b = 2;' },
];
const MANIFEST = guard.buildManifest({
  version: '0.1.0',
  tag: 'v0.1.0',
  commit: 'abc123',
  source: 'git+https://github.com/alhjry0o/azib-contracts.git#v0.1.0',
  files: FILES,
});

describe('vendor integrity guard', () => {
  it('hashes deterministically and normalises separators', () => {
    expect(guard.sha256('x')).toBe(guard.sha256('x'));
    expect(guard.sha256('x')).not.toBe(guard.sha256('y'));
    expect(guard.normalizePath('a\\b\\c.js')).toBe('a/b/c.js');
  });

  it('prepends the generated banner exactly once', () => {
    const once = guard.toVendorContent('export const a = 1;');
    expect(once.startsWith('/* eslint-disable */')).toBe(true);
    expect(guard.toVendorContent(once)).toBe(once);
  });

  it('accepts only a tag equal to v + version', () => {
    expect(guard.tagMatchesVersion('v0.1.0', '0.1.0')).toBe(true);
    expect(guard.tagMatchesVersion('v0.2.0', '0.1.0')).toBe(false);
    expect(guard.tagMatchesVersion('main', '0.1.0')).toBe(false);
  });

  it('builds a sorted manifest of final-content checksums', () => {
    const keys = Object.keys(MANIFEST.files);
    expect(keys).toEqual([...keys].sort());
    expect(MANIFEST.files['index.js']).toBe(guard.sha256('export const a = 1;'));
  });

  it('passes an untouched vendor tree', () => {
    expect(guard.diffManifest(MANIFEST, FILES)).toEqual([]);
  });

  it('detects a hand edit, a missing file and an extra file', () => {
    const edited = [
      { path: 'index.js', content: 'export const a = 999;' },
      { path: 'enums/index.js', content: 'export const b = 2;' },
      { path: 'sneaky.js', content: 'export const c = 3;' },
    ];
    const kinds = guard.diffManifest(MANIFEST, edited).map((v) => `${v.kind}:${v.path}`);
    expect(kinds).toContain('changed:index.js');
    expect(kinds).toContain('extra:sneaky.js');
    const missing = guard.diffManifest(MANIFEST, [FILES[0]!]).map((v) => `${v.kind}:${v.path}`);
    expect(missing).toContain('missing:enums/index.js');
  });

  it('rejects a manifest whose tag disagrees with its version', () => {
    const bad = { ...MANIFEST, tag: 'v9.9.9' };
    expect(guard.diffManifest(bad, FILES).map((v) => v.kind)).toContain('tag-version-mismatch');
  });

  it('reports an invalid or absent manifest instead of passing silently', () => {
    expect(guard.diffManifest(null, FILES).map((v) => v.kind)).toEqual(['manifest-invalid']);
    expect(guard.diffManifest({}, FILES).map((v) => v.kind)).toEqual(['manifest-invalid']);
  });
});
