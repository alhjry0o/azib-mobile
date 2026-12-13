#!/usr/bin/env node
'use strict';
// ONE-SHOT mechanical import rewrite (M2b.2). Exact quoted-specifier matching
// only — no logic, no assertion, no prefix guessing. Idempotent.
// Dry-run by default; pass --write to apply.
//
// Every rule is listed here for audit. Compounds are matched as WHOLE quoted
// strings, so '@/contracts/enums' can never swallow '@/contracts/enums/donation'.
const GLOBAL_RULES = Object.freeze([
  { from: '@/contracts/enums/disbursement', to: '@/contracts-vendor/enums/disbursement' },
  { from: '@/contracts/enums/donation', to: '@/contracts-vendor/enums/donation' },
  { from: '@/contracts/enums', to: '@/contracts-vendor/enums' },
  { from: '@/contracts/privacy/suppression', to: '@/contracts-vendor/privacy/suppression' },
  { from: '@/contracts/text/normalize-arabic', to: '@/contracts-vendor/search/normalize-arabic' },
  { from: '@/contracts/errors', to: '@/contracts-vendor/errors' },
  { from: '@/contracts/result', to: '@/contracts-vendor/result' },
  { from: '@/core/text/normalize-arabic', to: '@/contracts-vendor/search/normalize-arabic' },
]);

/** Per-file relative rewrites: the machine shims are deleted, so point at vendor. */
const FILE_RULES = Object.freeze({
  'src/features/finance/services/disbursement-service.ts': [
    { from: '../state-machines/disbursement-machine', to: '@/contracts-vendor/state-machines/disbursement-machine' },
    { from: '../state-machines/guards', to: '@/contracts-vendor/state-machines/guards' },
  ],
  'src/features/finance/services/donation-intent-service.ts': [
    { from: '../state-machines/donation-machine', to: '@/contracts-vendor/state-machines/donation-machine' },
    { from: '../state-machines/guards', to: '@/contracts-vendor/state-machines/guards' },
  ],
  'src/features/assistance/__tests__/assistance-i18n.test.ts': [
    { from: '../state-machine/workflow', to: '../state-machine' },
  ],
});

const TARGETS = Object.freeze([
  'src/features/home/anonymize.ts',
  'src/features/impact/services/platform-impact-service.ts',
  'src/repositories/contracts/application.ts',
  'src/repositories/contracts/disbursement.ts',
  'src/repositories/contracts/donation.ts',
  'src/repositories/mock/application.ts',
  'src/features/assistance/services/workflow-service.ts',
  'src/features/assistance/hooks/use-assistance-applications.ts',
  'src/features/assistance/components/StatusTimeline.tsx',
  'src/features/assistance/screens/ApplicationDetailScreen.tsx',
  'src/features/assistance/screens/DecisionScreen.tsx',
  'src/features/assistance/screens/AppealScreen.tsx',
  'src/features/assistance/screens/MyApplicationsScreen.tsx',
  'src/features/finance/services/disbursement-service.ts',
  'src/features/finance/services/donation-intent-service.ts',
  'src/providers/mock/search.ts',
  'src/features/assistance/__tests__/assistance-i18n.test.ts',
]);

function rulesFor(filePath) {
  const extra = FILE_RULES[String(filePath).replace(/\\/g, '/')] ?? [];
  return [...extra, ...GLOBAL_RULES];
}

/** Replaces WHOLE quoted specifiers only. Returns the new source and a count. */
function rewriteSource(source, rules) {
  let out = source;
  let count = 0;
  for (const rule of rules) {
    for (const quote of ["'", '"']) {
      const needle = `${quote}${rule.from}${quote}`;
      const replacement = `${quote}${rule.to}${quote}`;
      let index = out.indexOf(needle);
      while (index !== -1) {
        out = out.slice(0, index) + replacement + out.slice(index + needle.length);
        count += 1;
        index = out.indexOf(needle, index + replacement.length);
      }
    }
  }
  return { source: out, count };
}

function main() {
  const { readFileSync, writeFileSync } = require('node:fs');
  const write = process.argv.includes('--write');
  let touched = 0;
  let total = 0;
  for (const file of TARGETS) {
    let source = '';
    try {
      source = readFileSync(file, 'utf8');
    } catch {
      console.error(`[repoint] MISSING FILE: ${file}`);
      process.exitCode = 1;
      continue;
    }
    const result = rewriteSource(source, rulesFor(file));
    if (result.count === 0) {
      console.log(`[repoint] unchanged: ${file}`);
      continue;
    }
    touched += 1;
    total += result.count;
    console.log(`[repoint] ${result.count} specifier(s): ${file}`);
    if (write) writeFileSync(file, result.source);
  }
  console.log(
    `[repoint] ${write ? 'applied' : 'dry-run'} — ${total} specifier(s) across ${touched} file(s). ${write ? '' : 'Re-run with --write to apply.'}`,
  );
}

module.exports = { GLOBAL_RULES, FILE_RULES, TARGETS, rulesFor, rewriteSource };

const invokedDirectly = String(process.argv[1] ?? '')
  .replace(/\\/g, '/')
  .endsWith('scripts/repoint-contracts.cjs');
if (invokedDirectly) main();
