#!/usr/bin/env node
// P19.2 — static PII leak scan. It COMPLEMENTS the backend pgTAP scan (which
// covers the public projections); this one covers what only the client can leak:
//   1. console.* carrying a sensitive identifier
//   2. a token/session key written to AsyncStorage
//   3. expo-secure-store imported outside its single boundary (ADR-0022)
// Escape hatch: `// security-allow-pii` on the SAME line.
//
// P19.3 — 'mocks' joined SCAN_ROOTS as a COMPENSATING CONTROL: the gitleaks
// path allowlist covers mocks/seed/offers.ts, which had no automated guard.
// .cjs + module.exports so it is both a CLI and unit-testable (ADR-0125).
const SCAN_ROOTS = ['src', 'app', 'mocks'];
const SCAN_EXTENSIONS = ['.ts', '.tsx'];
const ALLOW_MARKER = 'security-allow-pii';
const SECURE_BOUNDARY = 'src/features/auth/token-vault.ts';

const SENSITIVE = /\b(phone|phoneNumber|national_id|nationalId|identityHash|identity_hash|phoneHash|phone_hash|password|access_token|refresh_token|iban|cvv)\b/;
const CONSOLE_CALL = /\bconsole\s*\.\s*(log|info|warn|error|debug|trace)\s*\(/;
const ASYNC_WRITE = /\bAsyncStorage\s*\.\s*(setItem|mergeItem|multiSet|multiMerge)\s*\(/;
const TOKEN_KEY = /['"][^'"]*(token|session|auth|jwt)[^'"]*['"]/i;
const SECURE_IMPORT = /from\s*['"]expo-secure-store['"]/;

function normalizePath(p) {
  return String(p).replace(/\\/g, '/');
}

function isExcluded(path) {
  const p = normalizePath(path);
  return (
    p.includes('/__tests__/') ||
    p.includes('/contracts-vendor/') ||
    p.includes('/node_modules/') ||
    p.endsWith('.d.ts')
  );
}

function shouldScan(path) {
  const p = normalizePath(path);
  if (isExcluded(p)) return false;
  if (!SCAN_ROOTS.some((root) => p === root || p.startsWith(`${root}/`))) return false;
  return SCAN_EXTENSIONS.some((ext) => p.endsWith(ext));
}

function scanSource(source, path) {
  if (!shouldScan(path)) return [];
  const violations = [];
  const lines = String(source).split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    if (line.includes(ALLOW_MARKER)) continue;
    const at = { file: normalizePath(path), line: i + 1 };
    if (CONSOLE_CALL.test(line) && SENSITIVE.test(line)) {
      violations.push({ ...at, code: 'CONSOLE_PII' });
    }
    if (ASYNC_WRITE.test(line) && TOKEN_KEY.test(line)) {
      violations.push({ ...at, code: 'ASYNC_TOKEN' });
    }
    if (SECURE_IMPORT.test(line) && normalizePath(path) !== SECURE_BOUNDARY) {
      violations.push({ ...at, code: 'SECURESTORE_BOUNDARY' });
    }
  }
  return violations;
}

function main() {
  const { readdirSync, readFileSync, statSync } = require('node:fs');
  const { join } = require('node:path');
  const files = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      if (name === 'node_modules' || name.startsWith('.')) continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (shouldScan(full)) files.push(full);
    }
  };
  for (const root of SCAN_ROOTS) walk(root);
  const violations = files.flatMap((f) => scanSource(readFileSync(f, 'utf8'), f));
  if (violations.length > 0) {
    for (const v of violations) console.error(`[pii-scan] ${v.file}:${v.line} ${v.code}`);
    console.error(`[pii-scan] ${violations.length} violation(s).`);
    process.exitCode = 1;
    return;
  }
  console.log(`[pii-scan] OK - ${files.length} file(s) checked.`);
}

module.exports = { ALLOW_MARKER, SECURE_BOUNDARY, SCAN_ROOTS, isExcluded, shouldScan, scanSource };

const invoked = String(process.argv[1] ?? '').replace(/\\/g, '/').endsWith('scripts/pii-leak-scan.cjs');
if (invoked) main();
