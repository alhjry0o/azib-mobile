#!/usr/bin/env node
'use strict';
// Guard: the installed azib-contracts version MUST equal CONTRACTS_VERSION
// recorded in PROJECT_CONTEXT.md, and the dependency spec MUST be pinned to a
// tag over HTTPS (HRD M2b §9 — pin the tag, never a branch).
//
// CommonJS on purpose (ADR-0125): jest-runtime refuses require() of an ESM
// file, and this guard must be BOTH a CLI and unit-testable with no transform.
//
// NOT bound to `lint` yet: it fails until the owner adds the CONTRACTS_VERSION
// line, and binding it early would redden CI for a documentation gap.

const VERSION_TOKEN_RE =
  /CONTRACTS_VERSION[^\n\r0-9v]{0,40}v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)/;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const PINNED_HTTPS_TAG_RE = /^git\+https:\/\/[^\s#]+#v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/** Strips an optional leading `v`; returns null for anything malformed. */
function normalizeVersion(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().replace(/^v/, '');
  return SEMVER_RE.test(trimmed) ? trimmed : null;
}

/**
 * Reads the recorded version from the governance markdown.
 * Bounded to the SAME line so a prose mention cannot steal a number from
 * another line. Accepts `=`, `:`, backticks and table cells.
 */
function parseContractsVersion(markdown) {
  if (typeof markdown !== 'string') return null;
  const match = VERSION_TOKEN_RE.exec(markdown);
  if (!match) return null;
  return normalizeVersion(match[1] ?? '');
}

/** Reads `version` from the installed package.json text; null when unusable. */
function parseInstalledVersion(packageJsonText) {
  if (typeof packageJsonText !== 'string' || packageJsonText.trim().length === 0) return null;
  try {
    const parsed = JSON.parse(packageJsonText);
    if (!parsed || typeof parsed !== 'object') return null;
    return normalizeVersion(parsed.version);
  } catch {
    return null;
  }
}

/** True only for `git+https://…#vX.Y.Z`. Branches, SHAs and ssh are refused. */
function isPinnedTagSpec(spec) {
  return typeof spec === 'string' && PINNED_HTTPS_TAG_RE.test(spec.trim());
}

/**
 * Pure decision. Codes:
 *   MISSING_CONTRACTS_VERSION | NOT_INSTALLED | VERSION_MISMATCH | UNPINNED_SPEC | OK
 * `declaredSpec` is optional: when absent the pin check is skipped.
 */
function evaluateContractsVersion(input) {
  const expected = parseContractsVersion(input.markdown);
  if (expected === null) {
    return Object.freeze({
      ok: false,
      code: 'MISSING_CONTRACTS_VERSION',
      message:
        'CONTRACTS_VERSION is not recorded in PROJECT_CONTEXT.md. Add a line like `CONTRACTS_VERSION=v0.1.0` (owner action) and re-run.',
    });
  }
  const installed = normalizeVersion(input.installedVersion);
  if (installed === null) {
    return Object.freeze({
      ok: false,
      code: 'NOT_INSTALLED',
      message:
        'azib-contracts is not installed (or its package.json has no usable version). Run `npm install` first.',
    });
  }
  if (expected !== installed) {
    return Object.freeze({
      ok: false,
      code: 'VERSION_MISMATCH',
      message: `azib-contracts version mismatch: PROJECT_CONTEXT.md says v${expected} but v${installed} is installed.`,
    });
  }
  if (input.declaredSpec !== undefined && input.declaredSpec !== null) {
    if (!isPinnedTagSpec(input.declaredSpec)) {
      return Object.freeze({
        ok: false,
        code: 'UNPINNED_SPEC',
        message: `Dependency spec must be git+https://…#vX.Y.Z (pinned tag over HTTPS). Found: ${input.declaredSpec}`,
      });
    }
  }
  return Object.freeze({ ok: true, code: 'OK', message: `azib-contracts v${installed} matches CONTRACTS_VERSION.` });
}

function main() {
  const { readFileSync } = require('node:fs');
  const read = (path) => {
    try {
      return readFileSync(path, 'utf8');
    } catch {
      return null;
    }
  };

  const markdown = read('PROJECT_CONTEXT.md');
  if (markdown === null) {
    console.error('[contracts:check] PROJECT_CONTEXT.md not found. Run from the repo root.');
    process.exitCode = 1;
    return;
  }

  const installedText = read('node_modules/azib-contracts/package.json');
  const manifestText = read('package.json');
  let declaredSpec = null;
  if (manifestText !== null) {
    try {
      const manifest = JSON.parse(manifestText);
      const deps = (manifest && manifest.dependencies) || {};
      declaredSpec = typeof deps['azib-contracts'] === 'string' ? deps['azib-contracts'] : null;
    } catch {
      declaredSpec = null;
    }
  }

  const result = evaluateContractsVersion({
    markdown,
    installedVersion: parseInstalledVersion(installedText),
    declaredSpec,
  });

  if (!result.ok) {
    console.error(`[contracts:check] ${result.code}: ${result.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`[contracts:check] OK - ${result.message}`);
}

module.exports = {
  normalizeVersion,
  parseContractsVersion,
  parseInstalledVersion,
  isPinnedTagSpec,
  evaluateContractsVersion,
};

// The CLI runs only when invoked directly, never when a test requires it.
const invokedDirectly = String(process.argv[1] ?? '')
  .replace(/\\/g, '/')
  .endsWith('scripts/check-contracts-version.cjs');
if (invokedDirectly) main();
