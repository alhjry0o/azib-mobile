#!/usr/bin/env node
// P19.2 — two-layer supply-chain gate. NO blind severity ceiling.
//   Layer 1: ANY critical vulnerability fails, no exception, no registry.
//   Layer 2: every HIGH vulnerability that carries a DIRECT advisory must be
//            listed in the registry with a verdict and a written reason.
// Transitive-only nodes (via[] contains strings alone) are covered by their
// root, so a whole chain does not need one entry per hop.
//
// .cjs + module.exports so it is both a CLI and unit-testable (ADR-0125).
const REGISTRY_PATH = 'scripts/security-audit-registry.json';
const VERDICTS = ['FIXED', 'RISK_ACCEPTED', 'SCHEDULED'];

/** Roots = vulnerabilities carrying at least one direct advisory object. */
function auditRoots(audit) {
  const vulns = audit && typeof audit === 'object' ? audit.vulnerabilities : null;
  if (!vulns || typeof vulns !== 'object') return [];
  const roots = [];
  for (const entry of Object.values(vulns)) {
    if (!entry || typeof entry !== 'object') continue;
    const severity = String(entry.severity ?? '');
    if (severity !== 'high' && severity !== 'critical') continue;
    const via = Array.isArray(entry.via) ? entry.via : [];
    const ids = via
      .filter((v) => v && typeof v === 'object')
      .map((v) => String(v.url ?? v.source ?? v.title ?? ''))
      .filter((v) => v.length > 0);
    if (ids.length === 0) continue;
    roots.push({ name: String(entry.name ?? ''), severity, ids });
  }
  return roots.sort((a, b) => a.name.localeCompare(b.name));
}

function criticalCount(audit) {
  const meta = audit && audit.metadata && audit.metadata.vulnerabilities;
  if (!meta || typeof meta !== 'object') return 0;
  const value = Number(meta.critical ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function validateRegistry(registry) {
  const violations = [];
  const entries = registry && Array.isArray(registry.entries) ? registry.entries : null;
  if (!entries) return [{ code: 'REGISTRY_INVALID', detail: 'entries[] is missing' }];
  const seen = new Set();
  for (const entry of entries) {
    const pkg = String((entry && entry.package) ?? '');
    const severity = String((entry && entry.severity) ?? '');
    const verdict = String((entry && entry.verdict) ?? '');
    const reason = String((entry && entry.reason) ?? '').trim();
    const reviewAt = String((entry && entry.reviewAt) ?? '').trim();
    const key = `${pkg}@${severity}`;
    if (pkg.length === 0) violations.push({ code: 'ENTRY_NO_PACKAGE', detail: key });
    if (severity !== 'high' && severity !== 'critical') {
      violations.push({ code: 'ENTRY_BAD_SEVERITY', detail: key });
    }
    if (!VERDICTS.includes(verdict)) violations.push({ code: 'ENTRY_BAD_VERDICT', detail: key });
    if (reason.length === 0) violations.push({ code: 'ENTRY_NO_REASON', detail: key });
    if (reviewAt.length === 0) violations.push({ code: 'ENTRY_NO_REVIEW', detail: key });
    if (seen.has(key)) violations.push({ code: 'ENTRY_DUPLICATE', detail: key });
    seen.add(key);
  }
  return violations;
}

function evaluateGate(audit, registry) {
  const violations = [...validateRegistry(registry)];
  const critical = criticalCount(audit);
  if (critical > 0) violations.push({ code: 'CRITICAL_PRESENT', detail: String(critical) });
  const entries = (registry && registry.entries) || [];
  const known = new Map(entries.map((e) => [`${e.package}@${e.severity}`, e]));
  const unlisted = [];
  for (const root of auditRoots(audit)) {
    if (root.severity === 'critical') continue; // already a hard failure above
    if (!known.has(`${root.name}@${root.severity}`)) {
      unlisted.push(root);
      violations.push({ code: 'HIGH_UNLISTED', detail: `${root.name} (${root.ids.join(', ')})` });
    }
  }
  return { ok: violations.length === 0, violations, unlisted };
}

function main() {
  const { execFileSync } = require('node:child_process');
  const { readFileSync } = require('node:fs');
  let raw;
  try {
    raw = execFileSync('npm', ['audit', '--json'], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  } catch (error) {
    // npm audit exits non-zero when it finds advisories; the JSON is still valid.
    raw = error && error.stdout ? String(error.stdout) : '';
  }
  let audit;
  try {
    audit = JSON.parse(raw);
  } catch {
    console.error('[audit-gate] npm audit produced no parseable JSON.');
    process.exitCode = 1;
    return;
  }
  let registry;
  try {
    registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'));
  } catch {
    console.error(`[audit-gate] ${REGISTRY_PATH} is missing or unreadable.`);
    process.exitCode = 1;
    return;
  }
  const result = evaluateGate(audit, registry);
  for (const root of auditRoots(audit)) {
    console.log(`[audit-gate] root ${root.name} (${root.severity}) -> ${root.ids.join(', ')}`);
  }
  if (!result.ok) {
    for (const v of result.violations) console.error(`[audit-gate] ${v.code}: ${v.detail}`);
    console.error('[audit-gate] FAILED. Record the root above with a written reason, or fix it.');
    process.exitCode = 1;
    return;
  }
  console.log('[audit-gate] OK - zero critical, every high root is recorded.');
}

module.exports = { REGISTRY_PATH, VERDICTS, auditRoots, criticalCount, validateRegistry, evaluateGate };

const invoked = String(process.argv[1] ?? '').replace(/\\/g, '/').endsWith('scripts/audit-gate.cjs');
if (invoked) main();
