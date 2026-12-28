import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SECURE_CHUNK_BYTES,
  chunkKey,
  createSecureJsonStore,
  manifestKey,
  splitUtf8,
  utf8ByteLength,
} from '../secure-persistence';

// File-level mock: state lives INSIDE the factory (hoisting-safe) and every
// method is a jest.fn, so .mockRejectedValueOnce is guaranteed to exist
// regardless of how the global jest.setup mock is written.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    WHEN_UNLOCKED: 'WHEN_UNLOCKED',
    setItemAsync: jest.fn(async (k: string, v: string) => { store.set(k, v); }),
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    deleteItemAsync: jest.fn(async (k: string) => { store.delete(k); }),
  };
});

describe('utf8 helpers', () => {
  it('counts UTF-8 bytes per code point', () => {
    expect(utf8ByteLength('')).toBe(0);
    expect(utf8ByteLength('a')).toBe(1);
    expect(utf8ByteLength('©')).toBe(2);
    expect(utf8ByteLength('ع')).toBe(2); // i18n-allow-arabic
    expect(utf8ByteLength('😀')).toBe(4);
  });

  it('splits ASCII without exceeding the byte budget', () => {
    expect(splitUtf8('abc', 2)).toEqual(['ab', 'c']);
    expect(splitUtf8('', 10)).toEqual([]);
  });

  it('never breaks multi-byte code points', () => {
    expect(splitUtf8('ععع', 2)).toEqual(['ع', 'ع', 'ع']); // i18n-allow-arabic
    expect(splitUtf8('😀😀', 4)).toEqual(['😀', '😀']);
    // A single code point larger than the budget stays whole.
    expect(splitUtf8('😀', 3)).toEqual(['😀']);
  });

  it('rejects a non-positive budget', () => {
    expect(() => splitUtf8('a', 0)).toThrow();
  });

  it('round-trips a long Arabic string through join', () => {
    const text = 'ميزانية العرس '.repeat(500); // i18n-allow-arabic
    const chunks = splitUtf8(text, SECURE_CHUNK_BYTES);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(utf8ByteLength(chunk)).toBeLessThanOrEqual(SECURE_CHUNK_BYTES);
    }
    expect(chunks.join('')).toBe(text);
  });
});

describe('secure json store (native)', () => {
  let seq = 0;
  const nextKey = (prefix: string): string => {
    seq += 1;
    return `${prefix}-${seq}`;
  };

  it('writes chunked and reads back exactly', async () => {
    const key = nextKey('store-roundtrip');
    const store = createSecureJsonStore();
    const value = JSON.stringify({ note: 'خطة '.repeat(600) }); // i18n-allow-arabic
    const written = await store.write(key, value);
    expect(written.ok).toBe(true);

    const manifestRaw = await SecureStore.getItemAsync(manifestKey(key));
    const manifest = JSON.parse(manifestRaw ?? '{}') as { gen: number; chunks: number };
    expect(manifest.chunks).toBeGreaterThan(1);

    const read = await store.read(key);
    expect(read.ok).toBe(true);
    if (read.ok) expect(read.value).toBe(value);
  });

  it('reads null when a committed chunk is missing (corrupt)', async () => {
    const key = nextKey('store-missing');
    const store = createSecureJsonStore();
    await store.write(key, 'x'.repeat(SECURE_CHUNK_BYTES * 2 + 10));
    await SecureStore.deleteItemAsync(chunkKey(key, 1, 1));
    const read = await store.read(key);
    expect(read.ok).toBe(true);
    if (read.ok) expect(read.value).toBeNull();
  });

  it('migrates legacy AsyncStorage once and removes the plaintext', async () => {
    const key = nextKey('store-migrate');
    await AsyncStorage.setItem(key, '["legacy"]');
    const store = createSecureJsonStore();
    const first = await store.read(key);
    expect(first.ok).toBe(true);
    if (first.ok) expect(first.value).toBe('["legacy"]');
    await expect(AsyncStorage.getItem(key)).resolves.toBeNull();
    const second = await store.read(key);
    if (second.ok) expect(second.value).toBe('["legacy"]');
  });

  it('remove clears chunks, manifest and legacy', async () => {
    const key = nextKey('store-remove');
    const store = createSecureJsonStore();
    await store.write(key, '["a"]');
    await store.remove(key);
    const read = await store.read(key);
    if (read.ok) expect(read.value).toBeNull();
    expect(await SecureStore.getItemAsync(manifestKey(key))).toBeNull();
  });

  it('a failed chunk write keeps the previous committed generation', async () => {
    const key = nextKey('store-atomic');
    const store = createSecureJsonStore();
    await store.write(key, '["v1"]');
    (SecureStore.setItemAsync as jest.Mock).mockRejectedValueOnce(new Error('keychain full'));
    const failed = await store.write(key, '["v2"]'.repeat(400));
    expect(failed.ok).toBe(false);
    const read = await store.read(key);
    if (read.ok) expect(read.value).toBe('["v1"]');
  });
});

describe('secure json store (web fallback)', () => {
  const original = Platform.OS;
  afterEach(() => {
    (Platform as { OS: string }).OS = original;
  });

  it('uses AsyncStorage on web (no keychain)', async () => {
    (Platform as { OS: string }).OS = 'web';
    const store = createSecureJsonStore();
    const key = 'web-store-key';
    await store.write(key, '["w"]');
    expect(await AsyncStorage.getItem(key)).toBe('["w"]');
    const read = await store.read(key);
    if (read.ok) expect(read.value).toBe('["w"]');
    await store.remove(key);
    expect(await AsyncStorage.getItem(key)).toBeNull();
  });
});
