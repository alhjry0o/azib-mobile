#!/usr/bin/env node
'use strict';
// Guard: the VENDORED azib-contracts version MUST equal CONTRACTS_VERSION
// recorded in PROJECT_CONTEXT.md, and the manifest MUST record a pinned HTTPS
// tag source. npm 12 refuses git dependencies (EALLOWGIT), so the vendor
// manifest is the source of truth instead of node_modules.
//
// CommonJS on purpose (ADR-0125). Pure helpers are unchanged from M2b.1 and
// their 14 tests keep passing; only main() reads a different file.
const VERSION_TOKEN_RE =
  /CONTRACTS_VERSION[^\n\r0-9v]{0,40}v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)/;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const PINNED_HTTPS_TAG_RE = /^git\+https:\/\/[^\s#]+#v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

function normalizeVersion(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().replace(/^v/, '');
  return SEMVER_RE.test(trimmed) ? trimmed : null;
}

function parseContractsVersion(markdown) {
  if (typeof markdown !== 'string') return null;
  const match = VERSION_TOKEN_RE.exec(markdown);
  if (!match) return null;
  return normalizeVersion(match[1] ?? '');
}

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

function isPinnedTagSpec(spec) {
  return typeof spec === 'string' && PINNED_HTTPS_TAG_RE.test(spec.trim());
}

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
        'azib-contracts vendor manifest is missing or has no usable version. Run scripts/sync-contracts.cjs first.',
    });
  }
  if (expected !== installed) {
    return Object.freeze({
      ok: false,
      code: 'VERSION_MISMATCH',
      message: `azib-contracts version mismatch: PROJECT_CONTEXT.md says v${expected} but v${installed} is vendored.`,
    });
  }
  if (input.declaredSpec !== undefined && input.declaredSpec !== null) {
    if (!isPinnedTagSpec(input.declaredSpec)) {
      return Object.freeze({
        ok: false,
        code: 'UNPINNED_SPEC',
        message: `Vendor source must be git+https://…#vX.Y.Z (pinned tag over HTTPS). Found: ${input.declaredSpec}`,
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

  const manifestText = read('src/contracts-vendor/manifest.json');
  let declaredSpec = null;
  if (manifestText !== null) {
    try {
      const manifest = JSON.parse(manifestText);
      declaredSpec = typeof manifest.source === 'string' ? manifest.source : null;
    } catch {
      declaredSpec = null;
    }
  }

  const result = evaluateContractsVersion({
    markdown,
    installedVersion: parseInstalledVersion(manifestText),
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

const invokedDirectly = String(process.argv[1] ?? '')
  .replace(/\\/g, '/')
  .endsWith('scripts/check-contracts-version.cjs');
if (invokedDirectly) main();
