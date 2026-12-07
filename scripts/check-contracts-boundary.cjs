#!/usr/bin/env node
// Boundary guard for src/contracts (M2.3 / ADR-0125).
//
// src/contracts must be self-contained and copyable verbatim into azib-contracts:
//   - every import is RELATIVE and resolves inside src/contracts
//   - no '@/' alias, no absolute path, no external package (react/react-native/expo/…)
// Tests are excluded: they may import '@/i18n' and other app modules.
//
// CommonJS on purpose: Jest runs in CJS mode and its runtime refuses require()
// of an ESM file. Keeping this guard .cjs makes it BOTH unit-testable and
// runnable as `node scripts/check-contracts-boundary.cjs` with no transform.
const CONTRACTS_ROOT = 'src/contracts';

function normalizePath(filePath) {
  return String(filePath).replace(/\\/g, '/');
}

function isContractsPath(filePath) {
  const p = normalizePath(filePath);
  return p === CONTRACTS_ROOT || p.startsWith(`${CONTRACTS_ROOT}/`);
}

function isTestPath(filePath) {
  const p = normalizePath(filePath);
  return p.includes('/__tests__/') || /\.test\.[cm]?[tj]sx?$/.test(p);
}

const SPECIFIER_PATTERNS = [
  /\bfrom\s*['"]([^'"\r\n]+)['"]/g,
  /\bimport\s*['"]([^'"\r\n]+)['"]/g,
  /\brequire\(\s*['"]([^'"\r\n]+)['"]\s*\)/g,
  /\bimport\(\s*['"]([^'"\r\n]+)['"]\s*\)/g,
];

function extractSpecifiers(source) {
  const found = new Set();
  for (const pattern of SPECIFIER_PATTERNS) {
    pattern.lastIndex = 0;
    let match = pattern.exec(source);
    while (match !== null) {
      const specifier = match[1];
      if (typeof specifier === 'string' && specifier.length > 0) found.add(specifier);
      match = pattern.exec(source);
    }
  }
  return [...found];
}

/** Resolves a relative specifier without node:path (keeps this module dependency-free). */
function resolveRelative(fromFile, specifier) {
  const segments = normalizePath(fromFile).split('/').slice(0, -1);
  for (const part of specifier.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') segments.pop();
    else segments.push(part);
  }
  return segments.join('/');
}

function classifySpecifier(specifier, fromFile) {
  if (specifier.startsWith('@/')) return { specifier, reason: 'alias-import' };
  if (specifier.startsWith('/')) return { specifier, reason: 'absolute-import' };
  if (!specifier.startsWith('.')) return { specifier, reason: 'external-package' };
  const resolved = resolveRelative(fromFile, specifier);
  if (!isContractsPath(resolved)) return { specifier, reason: 'outside-contracts', resolved };
  return null;
}

function checkSource(source, filePath) {
  if (!isContractsPath(filePath) || isTestPath(filePath)) return [];
  const violations = [];
  for (const specifier of extractSpecifiers(source)) {
    const problem = classifySpecifier(specifier, filePath);
    if (problem) violations.push({ file: normalizePath(filePath), ...problem });
  }
  return violations;
}

function checkFiles(files) {
  const violations = [];
  for (const file of files) {
    violations.push(...checkSource(file.source, file.path));
  }
  return violations;
}

function main() {
  const { readdirSync, readFileSync, statSync } = require('node:fs');
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = `${dir}/${entry}`;
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.[cm]?[tj]sx?$/.test(entry)) {
        files.push({ path: full, source: readFileSync(full, 'utf8') });
      }
    }
  };
  walk(CONTRACTS_ROOT);
  const violations = checkFiles(files);
  if (violations.length > 0) {
    for (const v of violations) {
      console.error(`[contracts-boundary] ${v.file}: ${v.reason} -> ${v.specifier}`);
    }
    console.error(
      `[contracts-boundary] ${violations.length} violation(s). src/contracts must be self-contained and use relative imports only.`,
    );
    process.exitCode = 1;
    return;
  }
  console.log(`[contracts-boundary] OK - ${files.length} file(s) checked.`);
}

module.exports = {
  normalizePath,
  isContractsPath,
  isTestPath,
  extractSpecifiers,
  resolveRelative,
  classifySpecifier,
  checkSource,
  checkFiles,
};

// The CLI runs only when invoked directly, never when a test requires it.
const invokedDirectly = normalizePath(process.argv[1] ?? '').endsWith(
  'scripts/check-contracts-boundary.cjs',
);
if (invokedDirectly) main();
