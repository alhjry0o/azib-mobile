// DECLARED OPEN ITEM (bootstrap deadlock): participants_organizer_insert needs
// private.wedding_can_edit(group_id), which reads an ACTIVE organizer row that
// does not exist yet at creation time. There is no self-insert policy, so the
// first addMember is refused by RLS (42501 => Forbidden). A server RPC is
// required; no grant is widened here.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  AddMemberInput, CreateInvitationInput, CreateJoinRequestInput, DecideJoinRequestInput,
  GroupInvitation, GroupMember, InvitationStatus, JoinRequest, UpdateMemberInput,
  WeddingGroupRepository,
} from '../contracts/wedding-group';

/** Only consent + withdrawal are client-writable (0039). */
const MEMBER_FORBIDDEN: readonly (keyof UpdateMemberInput)[] = Object.freeze(['role', 'status']);

function mapMember(row: Row): GroupMember {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    groupId: text(c.groupId),
    userId: text(c.userId),
    role: c.role as GroupMember['role'],
    status: c.status as GroupMember['status'],
    displayNameConsent: c.displayNameConsent === true,
    joinedAt: text(c.joinedAt),
    withdrawnAt: textOrNull(c.withdrawnAt),
  });
}

function mapJoinRequest(row: Row): JoinRequest {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    groupId: text(c.groupId),
    userId: text(c.userId),
    message: text(c.message),
    displayNameConsent: c.displayNameConsent === true,
    status: c.status as JoinRequest['status'],
    reasonKey: textOrNull(c.reasonKey),
    decidedBy: textOrNull(c.decidedBy),
    decidedAt: textOrNull(c.decidedAt),
  });
}

function mapInvitation(row: Row): GroupInvitation {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    groupId: text(c.groupId),
    inviterId: text(c.inviterId),
    inviteeId: text(c.inviteeId),
    status: c.status as InvitationStatus,
  });
}

export function createSupabaseWeddingGroupRepository(
  client: SupabaseClient,
): WeddingGroupRepository {
  const members = () => client.from('wedding_participants');
  const requests = () => client.from('wedding_join_requests');
  const invitations = () => client.from('wedding_invitations');
  return Object.freeze({
    async getMember(groupId: string, userId: string): Promise<Result<GroupMember | null>> {
      if (!isUuid(groupId) || !isUuid(userId)) return { ok: true, value: null };
      const { data, error } = await members()
        .select('*').eq('group_id', groupId).eq('user_id', userId).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? mapMember(data as Row) : null };
    },
    async listMembers(groupId: string): Promise<Result<readonly GroupMember[]>> {
      if (!isUuid(groupId)) return { ok: true, value: [] };
      const { data, error } = await members()
        .select('*').eq('group_id', groupId).order('joined_at', { ascending: true });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapMember(r as Row)) };
    },
    async addMember(input: AddMemberInput): Promise<Result<GroupMember>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (!isUuid(input.groupId) || !isUuid(input.userId)) {
        return { ok: false, error: mapDbError({ code: '22P02' }) };
      }
      // RLS refuses unless the CALLER is already an active organizer/co-organizer.
      const { data, error } = await members()
        .insert({
          group_id: input.groupId,
          user_id: input.userId,
          role: input.role ?? 'member',
          display_name_consent: input.displayNameConsent,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapMember(data as Row) };
    },
    async updateMember(id: string, input: UpdateMemberInput): Promise<Result<GroupMember>> {
      for (const field of MEMBER_FORBIDDEN) {
        if (input[field] !== undefined) {
          return { ok: false, error: forbidden('MEMBER_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const patch: Row = { updated_at: new Date().toISOString() };
      if (input.displayNameConsent !== undefined) patch.display_name_consent = input.displayNameConsent;
      if (input.withdrawnAt !== undefined) patch.withdrawn_at = input.withdrawnAt;
      const { data, error } = await members().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: mapMember(data as Row) };
    },
    async createJoinRequest(input: CreateJoinRequestInput): Promise<Result<JoinRequest>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.userId !== uid) return { ok: false, error: forbidden('NOT_REQUESTER') };
      if (!isUuid(input.groupId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      if (input.message.trim().length === 0) {
        return { ok: false, error: mapDbError({ code: '22023' }) };
      }
      const { data, error } = await requests()
        .insert({
          group_id: input.groupId,
          user_id: uid,
          message: input.message,
          display_name_consent: input.displayNameConsent,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapJoinRequest(data as Row) };
    },
    async listJoinRequests(groupId: string): Promise<Result<readonly JoinRequest[]>> {
      if (!isUuid(groupId)) return { ok: true, value: [] };
      const { data, error } = await requests()
        .select('*').eq('group_id', groupId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapJoinRequest(r as Row)) };
    },
    /** 0039 grants NO UPDATE on wedding_join_requests: decisions are staff-side. */
    async decideJoinRequest(
      _id: string, _input: DecideJoinRequestInput,
    ): Promise<Result<JoinRequest>> {
      return { ok: false, error: forbidden('JOIN_DECISION_NOT_CLIENT_WRITABLE') };
    },
    async createInvitation(input: CreateInvitationInput): Promise<Result<GroupInvitation>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.inviterId !== uid) return { ok: false, error: forbidden('NOT_INVITER') };
      if (!isUuid(input.groupId) || !isUuid(input.inviteeId)) {
        return { ok: false, error: mapDbError({ code: '22P02' }) };
      }
      const { data, error } = await invitations()
        .insert({
          group_id: input.groupId,
          inviter_id: uid,
          invitee_id: input.inviteeId,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapInvitation(data as Row) };
    },
    async listInvitations(groupId: string): Promise<Result<readonly GroupInvitation[]>> {
      if (!isUuid(groupId)) return { ok: true, value: [] };
      const { data, error } = await invitations()
        .select('*').eq('group_id', groupId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapInvitation(r as Row)) };
    },
    /**
     * The ONE status the server delegates: 0039 grants UPDATE(status) and
     * invitations_invitee_update restricts it to the invitee's own row.
     */
    async updateInvitation(id: string, status: InvitationStatus): Promise<Result<GroupInvitation>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { data, error } = await invitations()
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: mapInvitation(data as Row) };
    },
  });
}
