// SupportedStorage bridge over the EXISTING SecureStore boundary (token-vault).
// NO AsyncStorage: refresh tokens must never sit unencrypted on disk.
//
// token-vault exposes ONE slot. Supabase uses one storage key by default
// (userStorage is not configured), so the first key seen owns the vault and
// any additional key stays in memory — never silently overwriting the token.
//
// DECLARED OPEN ITEM: expo-secure-store warns above ~2048 bytes and
// token-vault.save keeps a memory copy when the keychain refuses, so session
// restore across restarts is not guaranteed on every device (#36 stays open).
import type { TokenVault } from '@/features/auth/token-vault';

/** Structurally assignable to Supabase's SupportedStorage (Promise returns). */
export interface SessionStorage {
  readonly isServer?: boolean;
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export function createSessionStorage(vault: TokenVault): SessionStorage {
  const overflow = new Map<string, string>();
  let primaryKey: string | null = null;
  return {
    isServer: false,
    async getItem(key: string): Promise<string | null> {
      // Before any write, the caller is asking for the persisted session.
      if (primaryKey === null || key === primaryKey) return vault.read();
      return overflow.get(key) ?? null;
    },
    async setItem(key: string, value: string): Promise<void> {
      if (primaryKey === null) primaryKey = key;
      if (key === primaryKey) {
        await vault.save(value);
        return;
      }
      overflow.set(key, value);
    },
    async removeItem(key: string): Promise<void> {
      if (primaryKey !== null && key === primaryKey) {
        await vault.clear();
        primaryKey = null;
        return;
      }
      overflow.delete(key);
    },
  };
}
