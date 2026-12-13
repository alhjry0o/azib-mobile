interface SyncModule {
  DEFAULT_TAG: string;
  pinnedSource(tag: string): string;
  cloneMatchesTag(cloneVersion: string, tag: string): boolean;
  isVendorablePath(relPath: string): boolean;
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const sync = require('../../../scripts/sync-contracts.cjs') as SyncModule;

describe('vendor sync helpers', () => {
  it('pins the source to HTTPS with the tag', () => {
    expect(sync.DEFAULT_TAG).toBe('v0.1.0');
    expect(sync.pinnedSource('v0.1.0')).toBe(
      'git+https://github.com/alhjry0o/azib-contracts.git#v0.1.0',
    );
  });

  it('refuses a clone whose version does not match the tag', () => {
    expect(sync.cloneMatchesTag('0.1.0', 'v0.1.0')).toBe(true);
    expect(sync.cloneMatchesTag('0.2.0', 'v0.1.0')).toBe(false);
    expect(sync.cloneMatchesTag('0.1.0', 'main')).toBe(false);
  });

  it('accepts emitted dist paths and refuses traversal or empty segments', () => {
    expect(sync.isVendorablePath('enums/index.js')).toBe(true);
    expect(sync.isVendorablePath('index.d.ts.map')).toBe(true);
    expect(sync.isVendorablePath('')).toBe(false);
    expect(sync.isVendorablePath('../outside.js')).toBe(false);
    expect(sync.isVendorablePath('a//b.js')).toBe(false);
  });
});
