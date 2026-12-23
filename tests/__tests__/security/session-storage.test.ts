import {
  SECURE_PAYLOAD_LIMIT,
  createSessionStorage,
  redactSession,
} from '@/adapters/supabase/session-storage';

interface FakeVault {
  readonly persistent: boolean;
  save(token: string): Promise<void>;
  read(): Promise<string | null>;
  clear(): Promise<void>;
}

function makeVault(): { vault: FakeVault; disk: () => string | null } {
  let slot: string | null = null;
  return {
    vault: {
      persistent: true,
      async save(token: string) { slot = token; },
      async read() { return slot; },
      async clear() { slot = null; },
    },
    disk: () => slot,
  };
}

const SESSION = JSON.stringify({
  access_token: 'a'.repeat(1200),
  refresh_token: 'r-123456',
  token_type: 'bearer',
  expires_at: 4102444800,
  expires_in: 3600,
  user: { id: 'u1', email: 'x@example.invalid' },
});

describe('session storage token split (#36)', () => {
  it('never writes the access token to disk', async () => {
    const { vault, disk } = makeVault();
    const storage = createSessionStorage(vault);
    await storage.setItem('sb-key', SESSION);
    expect(disk()).not.toContain('a'.repeat(1200));
    expect(disk()).toContain('"access_token":""');
  });

  it('persists the refresh token and the user shape', async () => {
    const { vault, disk } = makeVault();
    await createSessionStorage(vault).setItem('sb-key', SESSION);
    const parsed = JSON.parse(disk() ?? '{}') as Record<string, unknown>;
    expect(parsed.refresh_token).toBe('r-123456');
    expect(parsed.user).toEqual({ id: 'u1', email: 'x@example.invalid' });
  });

  it('forces expiry on the persisted copy so boot must refresh', async () => {
    const { vault, disk } = makeVault();
    await createSessionStorage(vault).setItem('sb-key', SESSION);
    const parsed = JSON.parse(disk() ?? '{}') as Record<string, unknown>;
    expect(parsed.expires_at).toBe(0);
    expect(parsed.expires_in).toBe(0);
  });

  it('same-process reads return the FULL live session', async () => {
    const { vault } = makeVault();
    const storage = createSessionStorage(vault);
    await storage.setItem('sb-key', SESSION);
    expect(await storage.getItem('sb-key')).toBe(SESSION);
  });

  it('a fresh bridge over the same vault returns the redacted boot copy', async () => {
    const { vault } = makeVault();
    await createSessionStorage(vault).setItem('sb-key', SESSION);
    const restarted = createSessionStorage(vault);
    const recovered = await restarted.getItem('sb-key');
    expect(recovered).not.toBeNull();
    const parsed = JSON.parse(recovered ?? '{}') as Record<string, unknown>;
    expect(parsed.access_token).toBe('');
    expect(parsed.refresh_token).toBe('r-123456');
  });

  it('a non-session value never touches the secure slot', async () => {
    const { vault, disk } = makeVault();
    const storage = createSessionStorage(vault);
    await storage.setItem('sb-key', SESSION);
    await storage.setItem('other-key', 'not-json');
    expect(disk()).toContain('r-123456');
    expect(await storage.getItem('other-key')).toBe('not-json');
  });

  it('removeItem clears both memory and the secure slot', async () => {
    const { vault, disk } = makeVault();
    const storage = createSessionStorage(vault);
    await storage.setItem('sb-key', SESSION);
    await storage.removeItem('sb-key');
    expect(disk()).toBeNull();
    expect(await storage.getItem('sb-key')).toBeNull();
  });

  it('redactSession refuses values that are not a session', () => {
    expect(redactSession('not-json')).toBeNull();
    expect(redactSession('{"a":1}')).toBeNull();
    expect(redactSession('{"refresh_token":""}')).toBeNull();
    expect(redactSession('null')).toBeNull();
  });

  it('a typical redacted payload stays under the SecureStore warning limit', () => {
    const redacted = redactSession(SESSION) ?? '';
    expect(redacted.length).toBeLessThan(SECURE_PAYLOAD_LIMIT);
  });
});
