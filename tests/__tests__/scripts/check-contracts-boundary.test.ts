interface Violation {
  readonly file: string;
  readonly specifier: string;
  readonly reason: string;
}
interface BoundaryModule {
  isContractsPath(path: string): boolean;
  isTestPath(path: string): boolean;
  extractSpecifiers(source: string): string[];
  resolveRelative(fromFile: string, specifier: string): string;
  checkSource(source: string, filePath: string): Violation[];
  checkFiles(files: readonly { path: string; source: string }[]): Violation[];
}

// The guard is CommonJS (.cjs) with no side effects on require (the CLI only runs
// when invoked directly), so requiring it here is safe and never scans the repo.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const boundary = require('../../../scripts/check-contracts-boundary.cjs') as BoundaryModule;

const FILE = 'src/contracts/machines/workflow.ts';

describe('contracts boundary guard', () => {
  it('recognises contracts paths and excludes tests', () => {
    expect(boundary.isContractsPath(FILE)).toBe(true);
    expect(boundary.isContractsPath('src/core/errors.ts')).toBe(false);
    expect(boundary.isTestPath('src/contracts/enums/__tests__/legacy-migration.test.ts')).toBe(
      true,
    );
    expect(boundary.isTestPath('src/contracts/privacy/suppression.test.ts')).toBe(true);
    expect(boundary.isTestPath(FILE)).toBe(false);
  });

  it('extracts every import form', () => {
    const source = [
      "import { AppError } from '../errors';",
      "import type { Result } from '../result';",
      "export * from './guards';",
      "import '../side-effect';",
      "const x = require('../lazy');",
      "const y = await import('../dynamic');",
    ].join('\n');
    const specs = boundary.extractSpecifiers(source);
    expect(specs).toEqual(
      expect.arrayContaining([
        '../errors',
        '../result',
        './guards',
        '../side-effect',
        '../lazy',
        '../dynamic',
      ]),
    );
  });

  it('accepts relative imports that stay inside contracts', () => {
    const source = [
      "import { AppError } from '../errors';",
      "import type { ApplicationStatus } from '../enums/application-status';",
      "export * from './guards';",
    ].join('\n');
    expect(boundary.checkSource(source, FILE)).toEqual([]);
  });

  it('rejects an alias import even when it points at contracts', () => {
    const violations = boundary.checkSource("import { ok } from '@/contracts/result';", FILE);
    expect(violations.length).toBe(1);
    expect(violations[0]?.reason).toBe('alias-import');
  });

  it('rejects external packages', () => {
    for (const specifier of ['react', 'react-native', 'expo-notifications', 'zod']) {
      const violations = boundary.checkSource(`import x from '${specifier}';`, FILE);
      expect(violations.length).toBe(1);
      expect(violations[0]?.reason).toBe('external-package');
    }
  });

  it('rejects a relative import that escapes contracts', () => {
    const violations = boundary.checkSource("import { logger } from '../../core/logger';", FILE);
    expect(violations.length).toBe(1);
    expect(violations[0]?.reason).toBe('outside-contracts');
  });

  it('ignores files outside contracts and all test files', () => {
    expect(boundary.checkSource("import x from 'react';", 'src/features/home/index.ts')).toEqual(
      [],
    );
    expect(
      boundary.checkSource(
        "import { translate } from '@/i18n';",
        'src/contracts/enums/__tests__/legacy-view-roundtrip.test.ts',
      ),
    ).toEqual([]);
  });

  it('aggregates violations across files', () => {
    const violations = boundary.checkFiles([
      { path: FILE, source: "import a from '../errors';" },
      { path: 'src/contracts/privacy/suppression.ts', source: "import b from 'react';" },
    ]);
    expect(violations.length).toBe(1);
    expect(violations[0]?.file).toBe('src/contracts/privacy/suppression.ts');
  });

  it('resolves relative segments without node:path', () => {
    expect(boundary.resolveRelative(FILE, '../errors')).toBe('src/contracts/errors');
    expect(boundary.resolveRelative(FILE, './guards')).toBe('src/contracts/machines/guards');
    expect(boundary.resolveRelative(FILE, '../../core/logger')).toBe('src/core/logger');
  });
});
