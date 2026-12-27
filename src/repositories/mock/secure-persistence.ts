// P20 (#100, ق-6): encrypted-at-rest JSON persistence for budget plans and
// checklists. SecureStore IS the encryption boundary (ADR-0022): every native
// byte passes through token-vault named slots. No new crypto dependency and no
// invented cipher.
//
// Why chunks: SecureStore warns above 2048 bytes (#36). A plan can hold 60 lines
// and a checklist 120 items, so the payload is split into <=1024-byte UTF-8
// chunks (safe margin, multi-byte Arabic aware) and committed through a
// two-generation manifest:
//   * write all chunks of gen+1, THEN flip the manifest (the commit point);
//   * a failed write leaves the previous committed generation intact;
//   * orphan chunks of an aborted gen are ignored and reused next write.
// Corrupt/incomplete data under a committed manifest reads as null (the factory
// then starts empty — the same honest contract as a corrupt AsyncStorage blob).
//
// Web has no keychain ⇒ AsyncStorage fallback (declared limitation, status quo;
// the ق-6 device-disk risk acceptance is about native). Migration from legacy
// AsyncStorage happens once on first native read, then the plaintext is removed.
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createNamedSlot } from '@/features/auth/token-vault';
import { toAppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';

/** Conservative chunk size in UTF-8 bytes (SecureStore warns above 2048). */
export const SECURE_CHUNK_BYTES = 1024;
const MANIFEST_SUFFIX = '.sv.manifest';

interface Manifest {
  readonly v: 1;
  readonly gen: number;
  readonly chunks: number;
}

export function manifestKey(key: string): string {
  return `${key}${MANIFEST_SUFFIX}`;
}

export function chunkKey(key: string, gen: number, index: number): string {
  return `${key}.sv.g${gen}.c${index}`;
}

/** UTF-8 byte length without TextEncoder (Hermes/Jest safe). Pure. */
export function utf8ByteLength(text: string): number {
  let bytes = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp <= 0x7f) bytes += 1;
    else if (cp <= 0x7ff) bytes += 2;
    else if (cp <= 0xffff) bytes += 3;
    else bytes += 4;
  }
  return bytes;
}

/**
 * Split into chunks of at most `maxBytes` UTF-8 bytes, never breaking a code
 * point (surrogate pairs stay whole). A single code point larger than maxBytes
 * becomes its own chunk (cannot happen at 1024, max code point is 4 bytes).
 */
export function splitUtf8(text: string, maxBytes: number): readonly string[] {
  if (maxBytes < 1) throw new Error('splitUtf8: maxBytes must be >= 1');
  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;
  for (const ch of text) {
    const size = utf8ByteLength(ch);
    if (currentBytes + size > maxBytes && current.length > 0) {
      chunks.push(current);
      current = '';
      currentBytes = 0;
    }
    current += ch;
    currentBytes += size;
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

function parseManifest(raw: string | null): Manifest | null {
  if (raw === null) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== 'object') return null;
  const m = parsed as Record<string, unknown>;
  if (m.v !== 1) return null;
  if (typeof m.gen !== 'number' || !Number.isInteger(m.gen) || m.gen < 1) return null;
  if (typeof m.chunks !== 'number' || !Number.isInteger(m.chunks) || m.chunks < 0) {
    return null;
  }
  return { v: 1, gen: m.gen, chunks: m.chunks };
}

export interface SecureJsonStore {
  read(key: string): Promise<Result<string | null>>;
  write(key: string, value: string): Promise<Result<void>>;
  remove(key: string): Promise<Result<void>>;
}

async function writeNative(key: string, value: string): Promise<Result<void>> {
  try {
    const previous = parseManifest(await createNamedSlot(manifestKey(key)).read());
    const gen = (previous?.gen ?? 0) + 1;
    const chunks = splitUtf8(value, SECURE_CHUNK_BYTES);
    for (let i = 0; i < chunks.length; i += 1) {
      await createNamedSlot(chunkKey(key, gen, i)).save(chunks[i] ?? '');
    }
    const next: Manifest = { v: 1, gen, chunks: chunks.length };
    // Manifest flip is the commit point.
    await createNamedSlot(manifestKey(key)).save(JSON.stringify(next));
    if (previous) {
      for (let i = 0; i < previous.chunks; i += 1) {
        try {
          await createNamedSlot(chunkKey(key, previous.gen, i)).clear();
        } catch {
          // Orphan cleanup is best-effort; stale chunks are never read.
        }
      }
    }
    return ok(undefined);
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

async function readNative(key: string): Promise<Result<string | null>> {
  try {
    const manifest = parseManifest(await createNamedSlot(manifestKey(key)).read());
    if (manifest === null) {
      // One-time migration from the legacy plaintext store.
      const legacy = await AsyncStorage.getItem(key);
      if (legacy === null) return ok(null);
      const written = await writeNative(key, legacy);
      if (!written.ok) return written; // keep legacy intact; retry next boot
      try {
        await AsyncStorage.removeItem(key);
      } catch {
        // Manifest already committed; leftover plaintext is removed next read.
      }
      return ok(legacy);
    }
    const parts: string[] = [];
    for (let i = 0; i < manifest.chunks; i += 1) {
      const part = await createNamedSlot(chunkKey(key, manifest.gen, i)).read();
      if (part === null) return ok(null); // incomplete => start empty (declared)
      parts.push(part);
    }
    return ok(parts.join(''));
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

async function removeNative(key: string): Promise<Result<void>> {
  try {
    const manifest = parseManifest(await createNamedSlot(manifestKey(key)).read());
    if (manifest) {
      for (let i = 0; i < manifest.chunks; i += 1) {
        await createNamedSlot(chunkKey(key, manifest.gen, i)).clear();
      }
    }
    await createNamedSlot(manifestKey(key)).clear();
    await AsyncStorage.removeItem(key);
    return ok(undefined);
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

export function createSecureJsonStore(): SecureJsonStore {
  if (Platform.OS === 'web') {
    return Object.freeze({
      async read(key: string): Promise<Result<string | null>> {
        try {
          return ok(await AsyncStorage.getItem(key));
        } catch (caught) {
          return { ok: false, error: toAppError(caught) };
        }
      },
      async write(key: string, value: string): Promise<Result<void>> {
        try {
          await AsyncStorage.setItem(key, value);
          return ok(undefined);
        } catch (caught) {
          return { ok: false, error: toAppError(caught) };
        }
      },
      async remove(key: string): Promise<Result<void>> {
        try {
          await AsyncStorage.removeItem(key);
          return ok(undefined);
        } catch (caught) {
          return { ok: false, error: toAppError(caught) };
        }
      },
    });
  }
  return Object.freeze({ read: readNative, write: writeNative, remove: removeNative });
}
