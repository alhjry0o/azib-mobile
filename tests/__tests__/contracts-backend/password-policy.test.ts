// P19.3 — HTTP proof of the SERVER password policy (config.jsonc is the source:
// minimum_password_length=8, password_requirements="letters_digits",
// secure_password_change=true).
//
// DECLARED LIMIT: the "stale session is refused" negative cannot be proven
// without waiting out GoTrue's freshness window. What IS proven: the adapter's
// re-auth path still works under the enabled setting, and the server rejects a
// weak password on UPDATE too — not only on sign-up.
import { anonClient, email, signUpActor } from './security-helpers';

describe('server password policy (HTTP)', () => {
  it('rejects a 6-character password even when it has letters and digits', async () => {
    const { data, error } = await anonClient().auth.signUp({
      email: email('pw-short'),
      password: 'Ab1xyz',
    });
    expect(data.session).toBeNull();
    expect(error).not.toBeNull();
  });

  it('rejects an 8-character password with no digit', async () => {
    const { data, error } = await anonClient().auth.signUp({
      email: email('pw-nodigit'),
      password: 'abcdefgh',
    });
    expect(data.session).toBeNull();
    expect(error).not.toBeNull();
  });

  it('accepts a password that satisfies both server rules', async () => {
    const actor = await signUpActor('pw-ok');
    expect(actor.userId.length).toBeGreaterThan(0);
    await actor.client.auth.signOut({ scope: 'local' });
  });

  it('secure_password_change does NOT break the re-auth then update path', async () => {
    const client = anonClient();
    const address = email('pw-change');
    const created = await client.auth.signUp({ email: address, password: 'Contract-Pass-1234' });
    expect(created.error).toBeNull();

    // Exactly what the adapter does: re-authenticate inside the sensitive op.
    const again = await client.auth.signInWithPassword({
      email: address,
      password: 'Contract-Pass-1234',
    });
    expect(again.error).toBeNull();

    const updated = await client.auth.updateUser({ password: 'Contract-Pass-5678' });
    expect(updated.error).toBeNull();
    await client.auth.signOut({ scope: 'local' });
  });

  it('the server also rejects a WEAK password on update, not only on sign-up', async () => {
    const client = anonClient();
    const address = email('pw-weakupdate');
    await client.auth.signUp({ email: address, password: 'Contract-Pass-1234' });
    await client.auth.signInWithPassword({ email: address, password: 'Contract-Pass-1234' });
    const updated = await client.auth.updateUser({ password: 'abcdefgh' });
    expect(updated.error).not.toBeNull();
    await client.auth.signOut({ scope: 'local' });
  });
});
