#!/usr/bin/env node
// P18b (د-10) — drift guard. The COMMITTED src/types/database.ts must equal the
// freshly generated types. Any schema change without re-committing fails CI.
// .cjs + module.exports so it is both a CLI and unit-testable (ADR-0125).
const COMMITTED = 'src/types/database.ts';

function normalize(text) {
  return String(text).replace(/\r\n/g, '\n').replace(/\s+$/g, '');
}

function diffTypes(committed, generated) {
  if (normalize(committed) === normalize(generated)) return [];
  const a = normalize(committed).split('\n');
  const b = normalize(generated).split('\n');
  const violations = [];
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i += 1) {
    if (a[i] !== b[i]) {
      violations.push({ line: i + 1, committed: a[i] ?? null, generated: b[i] ?? null });
      if (violations.length >= 5) break;
    }
  }
  return violations;
}

function main() {
  const generatedPath = process.argv[2];
  if (!generatedPath) {
    console.error('Usage: node scripts/check-db-types-drift.cjs <generated-types-path>');
    process.exitCode = 1;
    return;
  }
  const { readFileSync } = require('node:fs');
  let committed;
  let generated;
  try {
    committed = readFileSync(COMMITTED, 'utf8');
  } catch {
    console.error(`[db-types] ${COMMITTED} is missing. Commit the generated types.`);
    process.exitCode = 1;
    return;
  }
  try {
    generated = readFileSync(generatedPath, 'utf8');
  } catch {
    console.error(`[db-types] cannot read generated types at ${generatedPath}.`);
    process.exitCode = 1;
    return;
  }
  const violations = diffTypes(committed, generated);
  if (violations.length > 0) {
    for (const v of violations) {
      console.error(`[db-types] line ${v.line}: committed=${JSON.stringify(v.committed)} generated=${JSON.stringify(v.generated)}`);
    }
    console.error(`[db-types] ${COMMITTED} drifted from the database. Re-generate and commit.`);
    process.exitCode = 1;
    return;
  }
  console.log(`[db-types] OK - ${COMMITTED} matches the generated types.`);
}

module.exports = { COMMITTED, normalize, diffTypes };

const invoked = String(process.argv[1] ?? '').replace(/\\/g, '/').endsWith('scripts/check-db-types-drift.cjs');
if (invoked) main();
