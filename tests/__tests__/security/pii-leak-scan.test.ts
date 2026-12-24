interface Violation { file: string; line: number; code: string }
interface ScanModule {
  SCAN_ROOTS: readonly string[];
  shouldScan(path: string): boolean;
  isExcluded(path: string): boolean;
  scanSource(source: string, path: string): Violation[];
}

const scan = require('../../../scripts/pii-leak-scan.cjs') as ScanModule;

describe('pii leak scan', () => {
  it('scans app and src TypeScript only', () => {
    expect(scan.shouldScan('src/core/logger.ts')).toBe(true);
    expect(scan.shouldScan('app/_layout.tsx')).toBe(true);
    expect(scan.shouldScan('scripts/pii-leak-scan.cjs')).toBe(false);
    expect(scan.shouldScan('README.md')).toBe(false);
  });

  it('excludes tests, vendor and declarations', () => {
    expect(scan.isExcluded('src/x/__tests__/a.test.ts')).toBe(true);
    expect(scan.isExcluded('src/contracts-vendor/errors.js')).toBe(true);
    expect(scan.isExcluded('src/types/database.ts')).toBe(false);
    expect(scan.shouldScan('src/types/global.d.ts')).toBe(false);
  });

  it('flags a console call carrying a sensitive identifier', () => {
    const v = scan.scanSource('console.log(user.phoneNumber);', 'src/a.ts');
    expect(v).toHaveLength(1);
    expect(v[0]?.code).toBe('CONSOLE_PII');
    expect(v[0]?.line).toBe(1);
  });

  it('accepts a console call without sensitive identifiers', () => {
    expect(scan.scanSource('console.log("ready");', 'src/a.ts')).toEqual([]);
  });

  it('flags a token key written to AsyncStorage', () => {
    const v = scan.scanSource("AsyncStorage.setItem('auth.session', v);", 'src/a.ts');
    expect(v.some((x) => x.code === 'ASYNC_TOKEN')).toBe(true);
  });

  it('accepts a non-sensitive AsyncStorage key', () => {
    expect(scan.scanSource("AsyncStorage.setItem('azib.plans.v1', v);", 'src/a.ts')).toEqual([]);
  });

  it('enforces the single SecureStore boundary', () => {
    const line = "import * as SecureStore from 'expo-secure-store';";
    expect(scan.scanSource(line, 'src/features/auth/token-vault.ts')).toEqual([]);
    expect(scan.scanSource(line, 'src/adapters/supabase/session-storage.ts')
      .some((x) => x.code === 'SECURESTORE_BOUNDARY')).toBe(true);
  });

  it('honours the same-line allow marker only', () => {
    expect(scan.scanSource('console.log(phone); // security-allow-pii', 'src/a.ts')).toEqual([]);
    const twoLines = '// security-allow-pii\nconsole.log(phone);';
    expect(scan.scanSource(twoLines, 'src/a.ts')).toHaveLength(1);
  });

  // P19.3 — compensating control for the gitleaks path allowlist.
  it('covers mocks so the gitleaks-allowed seed file has an automated guard', () => {
    expect(scan.SCAN_ROOTS).toContain('mocks');
    expect(scan.shouldScan('mocks/seed/offers.ts')).toBe(true);
  });

  it('flags a leak inside mocks exactly as it does inside src', () => {
    const v = scan.scanSource('console.log(partner.contactPhone);', 'mocks/seed/offers.ts');
    expect(v).toHaveLength(1);
    expect(v[0]?.code).toBe('CONSOLE_PII');
    expect(v[0]?.file).toBe('mocks/seed/offers.ts');
  });
});
