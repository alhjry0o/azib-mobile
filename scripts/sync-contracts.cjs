#!/usr/bin/env node
'use strict';
// Copies azib-contracts dist (JS + declarations + maps) from a LOCAL CLONE at a
// pinned tag into src/contracts-vendor/, and records a checksum manifest.
// npm 12 refuses git dependencies (EALLOWGIT), so vendoring is the approved
// path. The clone must already be built: `npm ci && npm run build`.
//
// Usage: node scripts/sync-contracts.cjs <clone-path> [--tag v0.1.0]
const guard = require('./check-contracts-vendor.cjs');

const DEFAULT_TAG = 'v0.1.0';
const SOURCE_BASE = 'git+https://github.com/alhjry0o/azib-contracts.git';

/** Pure: the pinned HTTPS source recorded in the manifest. */
function pinnedSource(tag) {
  return `${SOURCE_BASE}#${tag}`;
}

/** Pure: a clone version must equal the tag without its leading `v`. */
function cloneMatchesTag(cloneVersion, tag) {
  return typeof cloneVersion === 'string' && typeof tag === 'string' && tag === `v${cloneVersion}`;
}

/** Pure: relative dist paths worth vendoring (everything the build emitted). */
function isVendorablePath(relPath) {
  const p = guard.normalizePath(relPath);
  return p.length > 0 && !p.split('/').some((s) => s === '' || s === '.' || s === '..');
}

function main() {
  const { execFileSync } = require('node:child_process');
  const { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } =
    require('node:fs');
  const { dirname, join } = require('node:path');

  const args = process.argv.slice(2);
  const clone = args.find((a) => !a.startsWith('--'));
  const tagFlagIndex = args.indexOf('--tag');
  const tag = tagFlagIndex >= 0 ? (args[tagFlagIndex + 1] ?? DEFAULT_TAG) : DEFAULT_TAG;

  if (!clone) {
    console.error('Usage: node scripts/sync-contracts.cjs <clone-path> [--tag v0.1.0]');
    process.exitCode = 1;
    return;
  }
  if (!existsSync(join(clone, 'package.json'))) {
    console.error(`[sync-contracts] ${clone} is not an azib-contracts clone.`);
    process.exitCode = 1;
    return;
  }

  const git = (...argv) => execFileSync('git', ['-C', clone, ...argv], { encoding: 'utf8' }).trim();
  let commit = '';
  let tagsAtHead = [];
  try {
    commit = git('rev-parse', 'HEAD');
    // Several tags may point at ONE commit (e.g. v0.1.0 + gate-G4).
    // `describe --exact-match` returns only one of them, so ask for ALL.
    tagsAtHead = git('tag', '--points-at', 'HEAD')
      .split('\n')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
  } catch {
    console.error('[sync-contracts] cannot read git HEAD/tags. Fetch tags and check out the tag.');
    process.exitCode = 1;
    return;
  }
  if (!tagsAtHead.includes(tag)) {
    console.error(
      `[sync-contracts] HEAD (${commit}) is not tagged "${tag}". Tags here: ${tagsAtHead.join(', ') || '(none)'}. Refusing to sync.`,
    );
    process.exitCode = 1;
    return;
  }

  const cloneVersion = JSON.parse(readFileSync(join(clone, 'package.json'), 'utf8')).version;
  if (!cloneMatchesTag(cloneVersion, tag)) {
    console.error(`[sync-contracts] clone version ${cloneVersion} does not match tag ${tag}.`);
    process.exitCode = 1;
    return;
  }

  const distDir = join(clone, 'dist');
  if (!existsSync(distDir)) {
    console.error('[sync-contracts] dist missing. Run `npm ci && npm run build` in the clone.');
    process.exitCode = 1;
    return;
  }

  const collected = [];
  const walk = (dir, prefix) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      const rel = prefix.length > 0 ? `${prefix}/${name}` : name;
      if (statSync(full).isDirectory()) walk(full, rel);
      else if (isVendorablePath(rel)) {
        collected.push({ path: guard.normalizePath(rel), content: guard.toVendorContent(readFileSync(full, 'utf8')) });
      }
    }
  };
  walk(distDir, '');
  if (collected.length === 0) {
    console.error('[sync-contracts] dist is empty. Build the clone first.');
    process.exitCode = 1;
    return;
  }

  const vendorDir = guard.VENDOR_DIR;
  if (existsSync(vendorDir)) rmSync(vendorDir, { recursive: true, force: true });
  for (const entry of collected) {
    const target = join(vendorDir, entry.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, entry.content);
  }

  const manifest = guard.buildManifest({
    version: cloneVersion,
    tag,
    commit,
    source: pinnedSource(tag),
    files: collected,
  });
  writeFileSync(join(vendorDir, guard.MANIFEST_NAME), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(
    `[sync-contracts] vendored azib-contracts ${tag} (${commit}) — ${collected.length} file(s) into ${vendorDir}.`,
  );
}

module.exports = { DEFAULT_TAG, pinnedSource, cloneMatchesTag, isVendorablePath };

const invokedDirectly = guard.normalizePath(process.argv[1] ?? '').endsWith(
  'scripts/sync-contracts.cjs',
);
if (invokedDirectly) main();
