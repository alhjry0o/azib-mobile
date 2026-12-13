interface RepointModule {
  TARGETS: readonly string[];
  rulesFor(file: string): readonly { from: string; to: string }[];
  rewriteSource(
    source: string,
    rules: readonly { from: string; to: string }[],
  ): { source: string; count: number };
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const repoint = require('../../../scripts/repoint-contracts.cjs') as RepointModule;

const ENUMS = repoint
  .rulesFor('src/repositories/mock/application.ts')
  .filter((r) => r.from.startsWith('@/contracts'));

describe('mechanical import repointing', () => {
  it('rewrites a quoted specifier and counts it', () => {
    const source = "import { isApplicationStatus } from '@/contracts/enums';";
    const result = repoint.rewriteSource(source, ENUMS);
    expect(result.count).toBe(1);
    expect(result.source).toContain("'@/contracts-vendor/enums'");
  });

  it('never lets the bare enums rule swallow a compound path', () => {
    const source = "import type { DisbursementStatus } from '@/contracts/enums/disbursement';";
    const result = repoint.rewriteSource(source, ENUMS);
    expect(result.source).toContain("'@/contracts-vendor/enums/disbursement'");
    expect(result.source).not.toContain("enums-vendor");
  });

  it('is idempotent — a second pass changes nothing', () => {
    const first = repoint.rewriteSource("import x from '@/contracts/enums';", ENUMS);
    const second = repoint.rewriteSource(first.source, ENUMS);
    expect(second.count).toBe(0);
    expect(second.source).toBe(first.source);
  });

  it('leaves unrelated specifiers untouched', () => {
    const source = "import { AppError } from '@/core/errors';";
    expect(repoint.rewriteSource(source, ENUMS)).toEqual({ source, count: 0 });
  });

  it('adds the file-specific machine rules only for their files', () => {
    const service = repoint.rulesFor('src/features/finance/services/disbursement-service.ts');
    expect(service.some((r) => r.from === '../state-machines/guards')).toBe(true);
    const other = repoint.rulesFor('src/repositories/mock/application.ts');
    expect(other.some((r) => r.from === '../state-machines/guards')).toBe(false);
  });

  it('targets every consumer listed by the scan', () => {
    expect(repoint.TARGETS.length).toBe(17);
    expect(repoint.TARGETS).toContain('src/providers/mock/search.ts');
    expect(repoint.TARGETS).toContain('src/features/assistance/__tests__/assistance-i18n.test.ts');
  });
});
