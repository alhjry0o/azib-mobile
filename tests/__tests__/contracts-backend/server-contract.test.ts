// SEPARATE harness for application / profile / program / audit.
//
// The protected application/profile/program contracts assert DEMO semantics
// (dataOrigin 'demo', client-writable status, writable catalog). The SERVER
// forbids all three. So this file asserts the contract the server actually
// enforces — without touching a single protected file and without widening a
// single grant.
import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseApplicationRepository } from '@/repositories/supabase/applications';
import { createSupabaseAuditRepository } from '@/repositories/supabase/audit';
import { createSupabaseProfileRepository } from '@/repositories/supabase/profiles';
import { createSupabaseProgramRepository } from '@/repositories/supabase/programs';
import { makeContext, seededProgramId, type ContractContext } from './harness';

const OTHER_USER = '00000000-0000-4000-8000-000000000002';

describe('server-enforced contract (application / profile / program / audit)', () => {
  let ctx: ContractContext | undefined;
  let programId = '';
  let profileId = '';

  const applications = (): ReturnType<typeof createSupabaseApplicationRepository> =>
    createSupabaseApplicationRepository(ctx!.client);
  const profiles = (): ReturnType<typeof createSupabaseProfileRepository> =>
    createSupabaseProfileRepository(ctx!.client);
  const programs = (): ReturnType<typeof createSupabaseProgramRepository> =>
    createSupabaseProgramRepository(ctx!.client);
  const audit = (): ReturnType<typeof createSupabaseAuditRepository> =>
    createSupabaseAuditRepository(ctx!.client);
  const client = (): SupabaseClient => ctx!.client;

  const newApplication = async (): Promise<string> => {
    const created = await applications().create({
      applicantId: ctx!.userId,
      programId,
      requestedAmount: 5000,
    });
    if (!created.ok) throw new Error('application setup failed');
    return created.value.id;
  };

  beforeAll(async () => {
    ctx = await makeContext();
    programId = await seededProgramId(client());
    // profiles.user_id is UNIQUE and archiving keeps the row, so exactly ONE
    // profile is created for this account, here.
    const created = await profiles().create({
      userId: ctx.userId,
      displayName: 'Contract Person',
      gender: 'unspecified',
      maritalStatus: 'single',
    });
    if (!created.ok) throw new Error('profile setup failed');
    profileId = created.value.id;
  });

  afterAll(async () => {
    await ctx?.dispose();
  });

  describe('programs are a read-only catalog', () => {
    it('reads a catalog program by id', async () => {
      const r = await programs().getById(programId);
      expect(r.ok).toBe(true);
      if (r.ok && r.value) {
        expect(r.value.currency).toBe('YER');
        expect(r.value.dataOrigin).toBe('real');
      }
    });

    it('lists catalog programs', async () => {
      const r = await programs().list({ limit: 5 });
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.value.total).toBeGreaterThanOrEqual(1);
    });

    it('refuses create (catalog is server-owned)', async () => {
      const r = await programs().create({
        nameKey: 'assistance:programs.clientMade',
        descriptionKey: 'assistance:programs.clientMadeDesc',
        minAmount: 1,
        maxAmount: 10,
      });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('refuses update', async () => {
      const r = await programs().update(programId, { status: 'closed' });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('refuses delete', async () => {
      const r = await programs().delete(programId);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('returns null for an unknown id', async () => {
      const r = await programs().getById('nonexistent');
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.value).toBeNull();
    });
  });

  describe('applications: owner-editable columns only', () => {
    it('creates a draft owned by the caller with dataOrigin real', async () => {
      const r = await applications().create({
        applicantId: ctx!.userId,
        programId,
        requestedAmount: 7000,
      });
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.value.status).toBe('draft');
        expect(r.value.dataOrigin).toBe('real');
        expect(r.value.currency).toBe('YER');
        expect(r.value.appealStatus).toBe('none');
        expect(r.value.disbursementStatus).toBe('none');
        // scoreVisibility is 'hidden': the advisory table has no client grant.
        expect(r.value.evaluation).toBeNull();
      }
    });

    it('rejects invalid input with Validation', async () => {
      const r = await applications().create({
        applicantId: '',
        programId: '',
        requestedAmount: -1,
      });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Validation');
    });

    it('refuses creating for another applicant', async () => {
      const r = await applications().create({
        applicantId: OTHER_USER,
        programId,
        requestedAmount: 1000,
      });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('refuses a direct status write', async () => {
      const id = await newApplication();
      const r = await applications().updateStatus(id, 'under_review');
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('submit is NotConnected: no RPC submits an existing draft', async () => {
      const id = await newApplication();
      const r = await applications().submit(id);
      expect(r.ok).toBe(false);
      if (!r.ok) {
        expect(r.error.kind).toBe('NotConnected');
        expect(r.error.meta.code).toBe('SUBMIT_DRAFT_RPC_MISSING');
      }
    });

    it('patches an owner-editable column without touching status', async () => {
      const id = await newApplication();
      const r = await applications().update(id, { requestedAmount: 9000 });
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.value.requestedAmount).toBe(9000);
        expect(r.value.status).toBe('draft');
      }
    });

    it('refuses the reviewer decision field', async () => {
      const id = await newApplication();
      const r = await applications().update(id, {
        decision: {
          outcome: 'rejected',
          reasonKeys: ['assistance:reasons.rejection.documentsIncomplete'],
          reviewerId: ctx!.userId,
          decidedAt: new Date().toISOString(),
          note: null,
        },
      });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('refuses the appeal axis', async () => {
      const id = await newApplication();
      const r = await applications().update(id, { appealStatus: 'open' });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('refuses the derived disbursement axis', async () => {
      const id = await newApplication();
      const r = await applications().update(id, { disbursementStatus: 'confirmed' });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('returns NotFound for an unknown id on update', async () => {
      const r = await applications().update('nonexistent', { notes: 'x' });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('NotFound');
    });

    it('archives on delete and then reads null', async () => {
      const id = await newApplication();
      const d = await applications().delete(id);
      if (!d.ok) throw new Error(`APP_DELETE ${d.error.kind} ${JSON.stringify(d.error.meta)}`);
      expect(d.ok).toBe(true);
      const r = await applications().getById(id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.value).toBeNull();
    });

    it('listByApplicant returns only the caller rows', async () => {
      await newApplication();
      const r = await applications().listByApplicant(ctx!.userId);
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.value.length).toBeGreaterThan(0);
        expect(r.value.every((a) => a.applicantId === ctx!.userId)).toBe(true);
      }
    });
  });

  describe('audit: append-only, reads are staff-only', () => {
    it('appends an owned application event', async () => {
      const id = await newApplication();
      const r = await audit().append({
        actorId: ctx!.userId,
        action: 'application.created',
        target: `application:${id}`,
        meta: {},
      });
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.value.id.length).toBeGreaterThan(0);
        expect(r.value.dataOrigin).toBe('real');
      }
    });

    it('refuses appending as another actor', async () => {
      const id = await newApplication();
      const r = await audit().append({
        actorId: OTHER_USER,
        action: 'application.created',
        target: `application:${id}`,
      });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('refuses an unowned target', async () => {
      const r = await audit().append({
        actorId: ctx!.userId,
        action: 'application.created',
        target: `application:${OTHER_USER}`,
      });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    });

    it('list is NotConnected (staff-only read)', async () => {
      const r = await audit().list();
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('NotConnected');
    });

    it('getById is NotConnected (staff-only read)', async () => {
      const r = await audit().getById(OTHER_USER);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('NotConnected');
    });
  });

  describe('profiles: archive is the only removal', () => {
    it('getByUserId resolves the caller profile', async () => {
      const r = await profiles().getByUserId(ctx!.userId);
      expect(r.ok).toBe(true);
      if (r.ok && r.value) {
        expect(r.value.userId).toBe(ctx!.userId);
        expect(r.value.dataOrigin).toBe('real');
      }
    });

    it('getById resolves it too', async () => {
      const r = await profiles().getById(profileId);
      expect(r.ok).toBe(true);
      if (r.ok && r.value) expect(r.value.id).toBe(profileId);
    });

    it('updates an owner-editable column', async () => {
      const r = await profiles().update(profileId, { displayName: 'Renamed Person' });
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.value.displayName).toBe('Renamed Person');
    });

    it('returns NotFound for an unknown id', async () => {
      const r = await profiles().update('nonexistent', { displayName: 'X' });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('NotFound');
    });

    it('a second profile for the same user is a Conflict', async () => {
      const r = await profiles().create({
        userId: ctx!.userId,
        displayName: 'Duplicate Person',
        gender: 'unspecified',
        maritalStatus: 'single',
      });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Conflict');
    });

    it('list is owner-scoped', async () => {
      const r = await profiles().list({ limit: 5 });
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.value.items.every((p) => p.userId === ctx!.userId)).toBe(true);
    });

    // DECLARED LAST: archiving keeps the row (user_id is UNIQUE), so no further
    // profile assertion may follow it for this account.
    it('delete archives the profile and then reads null', async () => {
      const d = await profiles().delete(profileId);
      if (!d.ok) throw new Error(`PROFILE_DELETE ${d.error.kind} ${JSON.stringify(d.error.meta)}`);
      expect(d.ok).toBe(true);
      const r = await profiles().getById(profileId);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.value).toBeNull();
    });
  });
});
