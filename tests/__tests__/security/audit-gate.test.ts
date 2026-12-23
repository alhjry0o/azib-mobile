interface Root { name: string; severity: string; ids: string[] }
interface Violation { code: string; detail: string }
interface GateModule {
  auditRoots(audit: unknown): Root[];
  criticalCount(audit: unknown): number;
  validateRegistry(registry: unknown): Violation[];
  evaluateGate(audit: unknown, registry: unknown): { ok: boolean; violations: Violation[] };
}

const gate = require('../../../scripts/audit-gate.cjs') as GateModule;

const entry = (over: Record<string, unknown> = {}) => ({
  id: null,
  package: 'plist',
  severity: 'high',
  reachability: 'build-time',
  verdict: 'RISK_ACCEPTED',
  reason: 'not shipped, trusted input only',
  reviewAt: 'P20',
  ...over,
});

const auditWith = (vulns: Record<string, unknown>, critical = 0) => ({
  metadata: { vulnerabilities: { critical } },
  vulnerabilities: vulns,
});

const directHigh = auditWith({
  plist: { name: 'plist', severity: 'high', via: [{ url: 'https://advisory/1' }] },
});

describe('audit gate', () => {
  it('collects only roots carrying a direct advisory', () => {
    const roots = gate.auditRoots(auditWith({
      plist: { name: 'plist', severity: 'high', via: [{ url: 'u' }] },
      xcode: { name: 'xcode', severity: 'high', via: ['plist'] },
    }));
    expect(roots.map((r) => r.name)).toEqual(['plist']);
  });

  it('ignores moderate and low severities', () => {
    expect(gate.auditRoots(auditWith({
      x: { name: 'x', severity: 'moderate', via: [{ url: 'u' }] },
    }))).toEqual([]);
  });

  it('reads the critical count from metadata', () => {
    expect(gate.criticalCount(auditWith({}, 2))).toBe(2);
    expect(gate.criticalCount({})).toBe(0);
  });

  it('fails on ANY critical even when it is recorded', () => {
    const result = gate.evaluateGate(auditWith({}, 1), { entries: [entry({ severity: 'critical' })] });
    expect(result.ok).toBe(false);
    expect(result.violations.some((v) => v.code === 'CRITICAL_PRESENT')).toBe(true);
  });

  it('passes a listed high root with a written reason', () => {
    expect(gate.evaluateGate(directHigh, { entries: [entry()] }).ok).toBe(true);
  });

  it('fails an unlisted high root and names it', () => {
    const result = gate.evaluateGate(directHigh, { entries: [] });
    expect(result.ok).toBe(false);
    expect(result.violations.some((v) => v.code === 'HIGH_UNLISTED' && v.detail.includes('plist'))).toBe(true);
  });

  it('rejects a RISK_ACCEPTED entry with no reason', () => {
    const violations = gate.validateRegistry({ entries: [entry({ reason: '  ' })] });
    expect(violations.some((v) => v.code === 'ENTRY_NO_REASON')).toBe(true);
  });

  it('rejects an unknown verdict and a missing review gate', () => {
    expect(gate.validateRegistry({ entries: [entry({ verdict: 'IGNORED' })] })
      .some((v) => v.code === 'ENTRY_BAD_VERDICT')).toBe(true);
    expect(gate.validateRegistry({ entries: [entry({ reviewAt: '' })] })
      .some((v) => v.code === 'ENTRY_NO_REVIEW')).toBe(true);
  });

  it('rejects duplicate package@severity entries', () => {
    const violations = gate.validateRegistry({ entries: [entry(), entry()] });
    expect(violations.some((v) => v.code === 'ENTRY_DUPLICATE')).toBe(true);
  });

  it('rejects a registry without entries', () => {
    expect(gate.validateRegistry({}).some((v) => v.code === 'REGISTRY_INVALID')).toBe(true);
  });
});
