interface Evaluation {
  readonly ok: boolean;
  readonly code: string;
  readonly message: string;
}
interface VersionModule {
  normalizeVersion(value: unknown): string | null;
  parseContractsVersion(markdown: string): string | null;
  parseInstalledVersion(text: string | null): string | null;
  isPinnedTagSpec(spec: string): boolean;
  evaluateContractsVersion(input: {
    markdown: string;
    installedVersion: string | null;
    declaredSpec?: string | null;
  }): Evaluation;
}

// CommonJS guard with no side effects on require (the CLI only runs when
// invoked directly), so requiring it here never touches the filesystem.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const guard = require('../../../scripts/check-contracts-version.cjs') as VersionModule;

const PINNED = 'git+https://github.com/alhjry0o/azib-contracts.git#v0.1.0';

describe('parseContractsVersion', () => {
  it('reads an assignment form', () => {
    expect(guard.parseContractsVersion('CONTRACTS_VERSION=v0.1.0')).toBe('0.1.0');
  });

  it('reads a bold markdown form with backticks', () => {
    const md = '- **CONTRACTS_VERSION**: `v0.1.0` — مصدر العقود.'; // i18n-allow-arabic
    expect(guard.parseContractsVersion(md)).toBe('0.1.0');
  });

  it('reads a table cell and tolerates a missing v prefix', () => {
    expect(guard.parseContractsVersion('| CONTRACTS_VERSION | 0.1.0 |')).toBe('0.1.0');
  });

  it('returns null when the token is absent', () => {
    expect(guard.parseContractsVersion('# PROJECT_CONTEXT\nno version here')).toBeNull();
  });

  it('never crosses a line to steal a number from prose', () => {
    const md = 'سطر CONTRACTS_VERSION مفقود\n| expo | 58.1.1 |\n'; // i18n-allow-arabic
    expect(guard.parseContractsVersion(md)).toBeNull();
  });
});

describe('normalizeVersion / parseInstalledVersion', () => {
  it('strips the v prefix and refuses malformed values', () => {
    expect(guard.normalizeVersion(' v1.2.3 ')).toBe('1.2.3');
    expect(guard.normalizeVersion('1.2')).toBeNull();
    expect(guard.normalizeVersion(null)).toBeNull();
  });

  it('reads version from package.json text and survives bad JSON', () => {
    expect(guard.parseInstalledVersion('{"version":"0.1.0"}')).toBe('0.1.0');
    expect(guard.parseInstalledVersion('{ broken')).toBeNull();
    expect(guard.parseInstalledVersion(null)).toBeNull();
  });
});

describe('isPinnedTagSpec', () => {
  it('accepts only https with a semver tag', () => {
    expect(guard.isPinnedTagSpec(PINNED)).toBe(true);
    expect(guard.isPinnedTagSpec(`${PINNED}-beta.1`)).toBe(true);
  });

  it('refuses branches, SHAs, ssh and shorthand', () => {
    const base = 'git+https://github.com/alhjry0o/azib-contracts.git';
    expect(guard.isPinnedTagSpec(`${base}#main`)).toBe(false);
    expect(guard.isPinnedTagSpec(`${base}#72ba151e8c96fe8d87c5b757af6ebe2870ef2e54`)).toBe(false);
    expect(guard.isPinnedTagSpec(base)).toBe(false);
    expect(guard.isPinnedTagSpec('git+ssh://git@github.com/alhjry0o/azib-contracts.git#v0.1.0')).toBe(false);
    expect(guard.isPinnedTagSpec('github:alhjry0o/azib-contracts#v0.1.0')).toBe(false);
  });
});

describe('evaluateContractsVersion', () => {
  const markdown = 'CONTRACTS_VERSION=v0.1.0';

  it('passes when recorded and installed agree and the spec is pinned', () => {
    const result = guard.evaluateContractsVersion({
      markdown,
      installedVersion: '0.1.0',
      declaredSpec: PINNED,
    });
    expect(result.ok).toBe(true);
    expect(result.code).toBe('OK');
  });

  it('fails explicitly when the governance line is missing', () => {
    const result = guard.evaluateContractsVersion({ markdown: '# doc', installedVersion: '0.1.0' });
    expect(result.ok).toBe(false);
    expect(result.code).toBe('MISSING_CONTRACTS_VERSION');
    expect(result.message).toContain('CONTRACTS_VERSION');
  });

  it('fails when the package is not installed', () => {
    const result = guard.evaluateContractsVersion({ markdown, installedVersion: null });
    expect(result.code).toBe('NOT_INSTALLED');
  });

  it('fails on a real mismatch and names both versions', () => {
    const result = guard.evaluateContractsVersion({ markdown, installedVersion: '0.2.0' });
    expect(result.code).toBe('VERSION_MISMATCH');
    expect(result.message).toContain('0.1.0');
    expect(result.message).toContain('0.2.0');
  });

  it('fails on an unpinned spec even when versions agree', () => {
    const result = guard.evaluateContractsVersion({
      markdown,
      installedVersion: '0.1.0',
      declaredSpec: 'git+https://github.com/alhjry0o/azib-contracts.git#main',
    });
    expect(result.code).toBe('UNPINNED_SPEC');
  });
});
