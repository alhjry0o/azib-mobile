// SupportedStorage bridge over the EXISTING SecureStore boundary (token-vault).
// NO AsyncStorage: refresh tokens must never sit unencrypted on disk.
//
// TOKEN SPLIT (#36):
//   * access_token lives in MEMORY ONLY and is never written to disk.
//   * The persisted copy keeps refresh_token + user + token_type and forces
//     expires_at to epoch 1 (truthy, unambiguously past) and expires_in to 0
//     with an empty access_token, so auth-js treats the recovered session as
//     expired and refreshes it on boot.
//   * Reads inside the same process return the FULL live session from memory,
//     so no forced refresh happens mid-session.
//
// token-vault exposes ONE slot. The primary key is the first key that ever
// receives a real session; every other key stays in memory and can never
// overwrite the token slot.
import type { TokenVault } from '@/features/auth/token-vault';

/** Structurally assignable to Supabase's SupportedStorage (Promise returns). */
export interface SessionStorage {
  readonly isServer?: boolean;
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

/** expo-secure-store warns above this size; token-vault owns the fallback. */
export const SECURE_PAYLOAD_LIMIT = 2048;

/**
 * Returns the disk-safe copy of a Supabase session, or null when the value is
 * not a session at all (code verifier, PKCE state, ...). Pure and unit-tested.
 */
export function redactSession(raw: string): string | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== 'object') return null;
  const session = parsed as Record<string, unknown>;
  const refresh = session.refresh_token;
  if (typeof refresh !== 'string' || refresh.length === 0) return null;
  return JSON.stringify({
    refresh_token: refresh,
    token_type: typeof session.token_type === 'string' ? session.token_type : 'bearer',
    // Forced expiry: epoch second 1 is TRUTHY and unambiguously past, so a
    // falsy-zero check cannot read it as "no expiry". Boot MUST refresh.
    expires_at: 1,
    expires_in: 0,
    // Never persisted. Kept as an empty string so the Session shape survives.
    access_token: '',
    user: session.user ?? null,
  });
}

export function createSessionStorage(vault: TokenVault): SessionStorage {
  const memory = new Map<string, string>();
  let primaryKey: string | null = null;

  return {
    isServer: false,

    async getItem(key: string): Promise<string | null> {
      const live = memory.get(key);
      if (live !== undefined) return live;
      if (primaryKey === null || key === primaryKey) {
        // Boot path: the redacted copy forces a refresh through refresh_token.
        return vault.read();
      }
      return null;
    },

    async setItem(key: string, value: string): Promise<void> {
      memory.set(key, value);
      const redacted = redactSession(value);
      // Non-session values never touch the secure slot.
      if (redacted === null) return;
      if (primaryKey === null) primaryKey = key;
      if (key !== primaryKey) return;
      await vault.save(redacted);
    },

    async removeItem(key: string): Promise<void> {
      memory.delete(key);
      if (primaryKey !== null && key === primaryKey) {
        await vault.clear();
        primaryKey = null;
      }
    },
  };
}
