// P19.3 — negative paths the P19.1 catalog matrix could not reach: embedded
// joins, cross-owner writes, and anon REST access. All on the real stack.
import { seededProgramId } from './harness';
import { anonClient, signUpActor, type Actor } from './security-helpers';

describe('IDOR and privilege negatives (HTTP)', () => {
  let owner: Actor;
  let stranger: Actor;
  let applicationId = '';

  beforeAll(async () => {
    owner = await signUpActor('idor-owner');
    stranger = await signUpActor('idor-stranger');
    const programId = await seededProgramId(owner.client);
    const created = await owner.client
      .from('assistance_applications')
      .insert({
        applicant_id: owner.userId,
        program_id: programId,
        requested_amount: 9000,
        data_origin: 'real',
      })
      .select('id')
      .single();
    if (created.error) throw new Error(`setup failed: ${created.error.message}`);
    applicationId = String((created.data as { id: string }).id);
    await owner.client.from('application_documents').insert({
      application_id: applicationId,
      kind: 'identity',
      file_id: 'f-1',
      file_name: 'id.pdf',
      mime_type: 'application/pdf',
      size_bytes: 1000,
      sha256: 'a'.repeat(64),
      data_origin: 'real',
    });
  });

  afterAll(async () => {
    await owner.client.auth.signOut({ scope: 'local' });
    await stranger.client.auth.signOut({ scope: 'local' });
  });

  it('a non-owner cannot read the row through an embedded join', async () => {
    const { data, error } = await stranger.client
      .from('assistance_applications')
      .select('id, application_documents(id, file_name)')
      .eq('id', applicationId);
    expect(error).toBeNull();
    expect(data ?? []).toEqual([]);
  });

  it('a non-owner UPDATE affects zero rows and changes nothing', async () => {
    const { data, error } = await stranger.client
      .from('assistance_applications')
      .update({ notes: 'tampered' })
      .eq('id', applicationId)
      .select('id');
    expect(error).toBeNull();
    expect(data ?? []).toEqual([]);

    const check = await owner.client
      .from('assistance_applications')
      .select('notes')
      .eq('id', applicationId)
      .single();
    expect((check.data as Record<string, unknown>).notes).not.toBe('tampered');
  });

  it('a non-owner DELETE is refused by the missing grant, before any policy', async () => {
    // application_documents carries NO client DELETE grant (0023). Per ADR-0009
    // a missing-grant denial raises 42501 BEFORE RLS — it is not "zero rows".
    // No grant is widened to make this look like a silent no-op.
    const { error } = await stranger.client
      .from('application_documents')
      .delete()
      .eq('application_id', applicationId);
    expect(error).not.toBeNull();
    expect((error as { code?: string }).code).toBe('42501');
  });

  it('anon is refused by privileges on a private table', async () => {
    const { error } = await anonClient().from('assistance_applications').select('id').limit(1);
    expect(error).not.toBeNull();
  });
});
