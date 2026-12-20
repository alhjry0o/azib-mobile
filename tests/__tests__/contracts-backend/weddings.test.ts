// The wedding bootstrap deadlock is MEASURED, never faked.
//
// participants_organizer_insert requires private.wedding_can_edit(group_id),
// which reads an ACTIVE organizer row that does not exist at creation time.
// There is no self-insert policy, so the FIRST addMember is refused (42501).
// Everything that needs an editor row therefore refuses too. A server RPC is
// the only fix; no grant is widened here.
import type { SupabaseClient } from '@supabase/supabase-js';
import { isPublished, subscribeToTable } from '@/adapters/supabase/realtime';
import { createSupabaseWeddingRepository } from '@/repositories/supabase/weddings';
import { createSupabaseWeddingGroupRepository } from '@/repositories/supabase/wedding-groups';
import { createSupabaseWeddingPollRepository } from '@/repositories/supabase/wedding-polls';
import { createSupabaseWeddingBudgetRepository } from '@/repositories/supabase/wedding-budgets';
import { createSupabaseWeddingChatRepository } from '@/repositories/supabase/wedding-chat';
import { subscribeToPolls, subscribeToVotes } from '@/repositories/supabase/wedding-realtime';
import { makeContext, type ContractContext } from './harness';

const ANY_UUID = '00000000-0000-4000-8000-000000000001';
const OTHER_UUID = '00000000-0000-4000-8000-000000000002';
const SCHEDULED = '2027-06-15T16:00:00.000Z';

/** Structural probe: proves the channel wiring WITHOUT opening a socket. */
function channelProbe(): { client: SupabaseClient; names: string[]; removed: string[] } {
  const names: string[] = [];
  const removed: string[] = [];
  const client = {
    channel: (name: string) => {
      names.push(name);
      return {
        on: () => undefined,
        subscribe: () => Promise.resolve('ok'),
      };
    },
    removeChannel: (channel: unknown) => {
      removed.push(String(channel));
      return Promise.resolve('ok');
    },
  } as unknown as SupabaseClient;
  return { client, names, removed };
}

describe('weddings on a real stack (bootstrap deadlock DECLARED)', () => {
  let ctx: ContractContext | undefined;

  const weddings = () => createSupabaseWeddingRepository(ctx!.client);
  const groups = () => createSupabaseWeddingGroupRepository(ctx!.client);
  const polls = () => createSupabaseWeddingPollRepository(ctx!.client);
  const budgets = () => createSupabaseWeddingBudgetRepository(ctx!.client);
  const chat = () => createSupabaseWeddingChatRepository(ctx!.client);

  const newWedding = async (): Promise<string> => {
    const created = await weddings().create({
      titleKey: 'weddings:custom.title',
      scheduledDate: SCHEDULED,
      capacity: 8,
    });
    if (!created.ok) throw new Error('wedding setup failed');
    return created.value.id;
  };

  beforeAll(async () => {
    ctx = await makeContext();
  });

  afterAll(async () => {
    await ctx?.dispose();
  });

  beforeEach(async () => {
    const { error } = await ctx!.client
      .from('group_weddings')
      .update({ deleted_at: new Date().toISOString() })
      .eq('organizer_id', ctx!.userId)
      .is('deleted_at', null);
    if (error) throw new Error('cleanup failed: group_weddings (archive)');
  });

  it('creates a draft wedding owned by the caller', async () => {
    const r = await weddings().create({
      titleKey: 'weddings:custom.title',
      scheduledDate: SCHEDULED,
      capacity: 8,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.status).toBe('draft');
      expect(r.value.dataOrigin).toBe('real');
      expect(r.value.organizerId).toBe(ctx!.userId);
    }
  });

  it('refuses coOrganizerIds on create (no INSERT grant)', async () => {
    const r = await weddings().create({
      titleKey: 'weddings:custom.title',
      scheduledDate: SCHEDULED,
      capacity: 8,
      coOrganizerIds: [OTHER_UUID],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.kind).toBe('Forbidden');
      expect(r.error.meta.code).toBe('WEDDING_COORGANIZERS_SERVER_OWNED');
    }
  });

  it('refuses status / coOrganizerIds / withdrawalPolicyVersion on update', async () => {
    const id = await newWedding();
    for (const patch of [
      { status: 'open' as const },
      { coOrganizerIds: [OTHER_UUID] },
      { withdrawalPolicyVersion: 'withdrawal-v2' },
    ]) {
      const r = await weddings().update(id, patch);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.kind).toBe('Forbidden');
    }
  });

  it('updates an owner-editable column', async () => {
    const id = await newWedding();
    const r = await weddings().update(id, { capacity: 10 });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.capacity).toBe(10);
      expect(r.value.status).toBe('draft');
    }
  });

  it('archives on delete and then reads null', async () => {
    const id = await newWedding();
    const d = await weddings().delete(id);
    expect(d.ok).toBe(true);
    const r = await weddings().getById(id);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBeNull();
  });

  it('the FIRST addMember is refused: no organizer row exists yet', async () => {
    const id = await newWedding();
    const r = await groups().addMember({
      groupId: id,
      userId: ctx!.userId,
      role: 'organizer',
      displayNameConsent: true,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.kind).toBe('Forbidden');
  });

  it('membership reads are empty for a non-member', async () => {
    const id = await newWedding();
    const member = await groups().getMember(id, ctx!.userId);
    expect(member.ok).toBe(true);
    if (member.ok) expect(member.value).toBeNull();
    const listed = await groups().listMembers(id);
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value).toEqual([]);
  });

  it('a join request can be created, but deciding it is not client-writable', async () => {
    const id = await newWedding();
    const created = await groups().createJoinRequest({
      groupId: id,
      userId: ctx!.userId,
      message: 'Please let me join this group.',
      displayNameConsent: true,
    });
    expect(created.ok).toBe(true);
    const listed = await groups().listJoinRequests(id);
    expect(listed.ok).toBe(true);
    if (listed.ok) expect(listed.value.length).toBe(1);
    if (!created.ok) return;
    const decided = await groups().decideJoinRequest(created.value.id, {
      decision: 'approved',
      decidedBy: ctx!.userId,
    });
    expect(decided.ok).toBe(false);
    if (!decided.ok) expect(decided.error.kind).toBe('Forbidden');
  });

  it('invitations / polls / budget versions need an editor row and are refused', async () => {
    const id = await newWedding();
    const invited = await groups().createInvitation({
      groupId: id,
      inviterId: ctx!.userId,
      inviteeId: OTHER_UUID,
    });
    expect(invited.ok).toBe(false);
    if (!invited.ok) expect(invited.error.kind).toBe('Forbidden');

    const poll = await polls().createPoll({
      groupId: id,
      questionKey: 'weddings:polls.dateQuestion',
      kind: 'date',
      options: [{ id: 'a', labelKey: 'weddings:polls.optionA' }],
      deadline: SCHEDULED,
      quorumPercent: 51,
      tieBreak: 'organizer_vote',
      createdById: ctx!.userId,
    });
    expect(poll.ok).toBe(false);
    if (!poll.ok) expect(poll.error.kind).toBe('Forbidden');

    const version = await budgets().createVersion({
      groupId: id,
      version: 1,
      splitMode: 'equal',
    });
    expect(version.ok).toBe(false);
    if (!version.ok) expect(version.error.kind).toBe('Forbidden');

    const closed = await polls().closePoll(ANY_UUID);
    expect(closed.ok).toBe(false);
    if (!closed.ok) expect(closed.error.kind).toBe('Forbidden');

    const service = await budgets().updateServiceRequest(ANY_UUID, 'accepted');
    expect(service.ok).toBe(false);
    if (!service.ok) expect(service.error.kind).toBe('Forbidden');

    const votes = await polls().listVotes(ANY_UUID);
    expect(votes.ok).toBe(true);
    if (votes.ok) expect(votes.value).toEqual([]);
  });

  it('chat: send is refused, report is NotConnected, removal and purge are Forbidden', async () => {
    const id = await newWedding();
    const sent = await chat().sendMessage({
      groupId: id,
      authorId: ctx!.userId,
      text: 'hello group',
    });
    expect(sent.ok).toBe(false);
    if (!sent.ok) expect(sent.error.kind).toBe('Forbidden');

    const reported = await chat().reportMessage(ANY_UUID, ctx!.userId);
    expect(reported.ok).toBe(false);
    if (!reported.ok) {
      expect(reported.error.kind).toBe('NotConnected');
      expect(reported.error.meta.code).toBe('WEDDING_MESSAGE_REPORT_POLICY_MISSING');
    }

    const removed = await chat().removeMessage(ANY_UUID, ctx!.userId);
    expect(removed.ok).toBe(false);
    if (!removed.ok) expect(removed.error.kind).toBe('Forbidden');

    const purged = await chat().purgeOlderThan(id, SCHEDULED);
    expect(purged.ok).toBe(false);
    if (!purged.ok) expect(purged.error.kind).toBe('Forbidden');

    const muted = await chat().muteMember(id, OTHER_UUID, ctx!.userId);
    expect(muted.ok).toBe(false);
    if (!muted.ok) expect(muted.error.kind).toBe('Forbidden');

    const messages = await chat().listMessages(id);
    expect(messages.ok).toBe(true);
    if (messages.ok) expect(messages.value).toEqual([]);
  });

  it('realtime helpers bind PUBLISHED tables only (wiring probe, no socket)', () => {
    expect(isPublished('wedding_polls')).toBe(true);
    expect(isPublished('wedding_votes')).toBe(true);
    expect(isPublished('wedding_messages')).toBe(true);
    expect(isPublished('eligibility_assessments')).toBe(false);
    expect(isPublished('dedup_fingerprints')).toBe(false);
    expect(isPublished('audit_logs')).toBe(false);

    const probe = channelProbe();
    const stopPolls = subscribeToPolls(probe.client, ANY_UUID, () => {});
    const stopVotes = subscribeToVotes(probe.client, ANY_UUID, () => {});
    const stopChat = createSupabaseWeddingChatRepository(probe.client).subscribe(
      ANY_UUID,
      () => {},
    );
    expect(probe.names.length).toBe(3);
    expect(probe.names[0]).toContain('wedding_polls');
    expect(probe.names[1]).toContain('wedding_votes');
    expect(probe.names[2]).toContain('wedding_messages');

    // A non-published table must not even create a channel.
    subscribeToTable(probe.client, 'audit_logs', 'id=eq.1', () => {});
    // A malformed id is refused before touching the client.
    subscribeToPolls(probe.client, 'not-a-uuid', () => {});
    expect(probe.names.length).toBe(3);

    expect(typeof stopPolls).toBe('function');
    stopPolls();
    stopVotes();
    stopChat();
    expect(probe.removed.length).toBe(3);
  });
});
