// P19.3 — export and deletion proven against the real stack.
// export_my_data must not disclose another party or any advisory evaluation.
// request_account_deletion ARCHIVES; it never erases, and invents no retention.
import { seededProgramId } from './harness';
import { signUpActor, type Actor } from './security-helpers';

describe('privacy lifecycle (HTTP/RPC)', () => {
  let owner: Actor;
  let other: Actor;
  let applicationId = '';
  const otherName = `Other-Person-${Math.random().toString(36).slice(2, 10)}`;

  beforeAll(async () => {
    owner = await signUpActor('privacy-owner');
    other = await signUpActor('privacy-other');

    await other.client.from('profiles').insert({
      user_id: other.userId,
      display_name: otherName,
      gender: 'unspecified',
      marital_status: 'single',
      data_origin: 'real',
    });
    
    await owner.client.from('profiles').insert({
      user_id: owner.userId,
      display_name: 'Privacy Owner',
      gender: 'unspecified',
      marital_status: 'single',
      phone: '777000001',
      data_origin: 'real',
    });

    const programId = await seededProgramId(owner.client);
    const created = await owner.client
      .from('assistance_applications')
      .insert({
        applicant_id: owner.userId,
        program_id: programId,
        requested_amount: 5000,
        data_origin: 'real',
      })
      .select('id')
      .single();
    if (created.error) throw new Error(`application setup failed: ${created.error.message}`);
    applicationId = String((created.data as { id: string }).id);

    await owner.client.from('donations').insert({
      donor_id: owner.userId,
      amount: 7000,
      data_origin: 'real',
    });
  });

  afterAll(async () => {
    await owner.client.auth.signOut({ scope: 'local' });
    await other.client.auth.signOut({ scope: 'local' });
  });

  it('export carries the caller own rows', async () => {
    const { data, error } = await owner.client.rpc('export_my_data');
    expect(error).toBeNull();
    const text = JSON.stringify(data);
    expect(text).toContain('Privacy Owner');
    expect(text).toContain(applicationId);
  });

  it('export never discloses another party', async () => {
    const { data } = await owner.client.rpc('export_my_data');
    expect(JSON.stringify(data)).not.toContain(otherName);
    expect(JSON.stringify(data)).not.toContain(other.userId);
  });

  it('export never discloses an advisory evaluation', async () => {
    const { data } = await owner.client.rpc('export_my_data');
    const text = JSON.stringify(data);
    expect(text).not.toContain('totalScore');
    expect(text).not.toContain('breakdown');
    expect(text).not.toContain('bandId');
  });

  it('deletion archives, never erases, and invents no retention window', async () => {
    const { data, error } = await owner.client.rpc('request_account_deletion');
    expect(error).toBeNull();
    const payload = data as Record<string, unknown>;
    expect(payload.archived).toBe(true);
    expect(payload.hardDelete).toBe(false);
    expect(payload.retentionDays).toBeNull();
  });

  it('the archived rows still exist and are de-identified', async () => {
    // 0050 moved the deleted_at filter to the adapter, so the owner can still
    // read the archived row here — which is exactly what proves "not erased".
    const profile = await owner.client
      .from('profiles')
      .select('display_name, phone, deleted_at')
      .eq('user_id', owner.userId)
      .single();
    expect(profile.error).toBeNull();
    const row = profile.data as Record<string, unknown>;
    expect(row.display_name).toBe('deleted-user');
    expect(row.phone).toBeNull();
    expect(row.deleted_at).not.toBeNull();

    const application = await owner.client
      .from('assistance_applications')
      .select('id, deleted_at')
      .eq('id', applicationId)
      .single();
    expect(application.error).toBeNull();
    expect((application.data as Record<string, unknown>).deleted_at).not.toBeNull();
  });
});
