import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, isNoRows, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, text, type Row } from '@/adapters/supabase/rows';
import { jsonArray } from './json';
import type {
  CastVoteInput, CreatePollInput, PollOption, WeddingPoll, WeddingPollRepository, WeddingVote,
} from '../contracts/wedding-poll';

function mapPoll(row: Row): WeddingPoll {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    groupId: text(c.groupId),
    questionKey: text(c.questionKey),
    kind: c.kind as WeddingPoll['kind'],
    options: jsonArray<PollOption>(c.options),
    deadline: text(c.deadline),
    quorumPercent: Number(c.quorumPercent ?? 0),
    tieBreak: c.tieBreak as WeddingPoll['tieBreak'],
    status: c.status as WeddingPoll['status'],
    createdById: text(c.createdById),
  });
}

function mapVote(row: Row): WeddingVote {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    pollId: text(c.pollId),
    userId: text(c.userId),
    optionId: text(c.optionId),
    castAt: text(c.castAt),
  });
}

export function createSupabaseWeddingPollRepository(
  client: SupabaseClient,
): WeddingPollRepository {
  const polls = () => client.from('wedding_polls');
  const votes = () => client.from('wedding_votes');
  const findVote = async (pollId: string, userId: string): Promise<Result<Row | null>> => {
    const { data, error } = await votes()
      .select('*').eq('poll_id', pollId).eq('user_id', userId).maybeSingle();
    if (error && !isNoRows(error)) return { ok: false, error: mapDbError(error) };
    return { ok: true, value: (data as Row | null) ?? null };
  };
  return Object.freeze({
    async getPoll(id: string): Promise<Result<WeddingPoll | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await polls().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? mapPoll(data as Row) : null };
    },
    async listPolls(groupId: string): Promise<Result<readonly WeddingPoll[]>> {
      if (!isUuid(groupId)) return { ok: true, value: [] };
      const { data, error } = await polls()
        .select('*').eq('group_id', groupId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapPoll(r as Row)) };
    },
    async createPoll(input: CreatePollInput): Promise<Result<WeddingPoll>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.createdById !== uid) return { ok: false, error: forbidden('NOT_POLL_CREATOR') };
      if (!isUuid(input.groupId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      if (input.questionKey.trim().length === 0 || input.options.length === 0) {
        return { ok: false, error: mapDbError({ code: '22023' }) };
      }
      // RLS additionally requires wedding_can_edit(group_id).
      const { data, error } = await polls()
        .insert({
          group_id: input.groupId,
          question_key: input.questionKey,
          kind: input.kind,
          options: input.options,
          deadline: input.deadline,
          quorum_percent: input.quorumPercent,
          tie_break: input.tieBreak,
          created_by_id: uid,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapPoll(data as Row) };
    },
    /** 0039 grants NO UPDATE on wedding_polls: closing is not client-writable. */
    async closePoll(_id: string): Promise<Result<WeddingPoll>> {
      return { ok: false, error: forbidden('POLL_CLOSE_NOT_CLIENT_WRITABLE') };
    },
    /** unique(poll_id, user_id): re-casting REPLACES the vote (0039 UPDATE grant). */
    async castVote(input: CastVoteInput): Promise<Result<WeddingVote>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.userId !== uid) return { ok: false, error: forbidden('NOT_VOTER') };
      if (!isUuid(input.pollId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      if (input.optionId.trim().length === 0) {
        return { ok: false, error: mapDbError({ code: '22023' }) };
      }
      const existing = await findVote(input.pollId, uid);
      if (!existing.ok) return existing;
      if (existing.value) {
        const { data, error } = await votes()
          .update({
            option_id: input.optionId,
            cast_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', String(existing.value.id)).select('*').maybeSingle();
        if (error) return { ok: false, error: mapDbError(error) };
        if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
        return { ok: true, value: mapVote(data as Row) };
      }
      const inserted = await votes()
        .insert({ poll_id: input.pollId, user_id: uid, option_id: input.optionId, data_origin: 'real' })
        .select('*').single();
      if (inserted.error) {
        // A concurrent cast won the race: replace that row instead.
        if ((inserted.error as { code?: string }).code === '23505') {
          const again = await findVote(input.pollId, uid);
          if (!again.ok) return again;
          if (again.value) {
            const { data, error } = await votes()
              .update({
                option_id: input.optionId,
                cast_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              })
              .eq('id', String(again.value.id)).select('*').maybeSingle();
            if (error) return { ok: false, error: mapDbError(error) };
            if (data) return { ok: true, value: mapVote(data as Row) };
          }
        }
        return { ok: false, error: mapDbError(inserted.error) };
      }
      return { ok: true, value: mapVote(inserted.data as Row) };
    },
    async getVote(pollId: string, userId: string): Promise<Result<WeddingVote | null>> {
      if (!isUuid(pollId) || !isUuid(userId)) return { ok: true, value: null };
      const found = await findVote(pollId, userId);
      if (!found.ok) return found;
      return { ok: true, value: found.value ? mapVote(found.value) : null };
    },
    async listVotes(pollId: string): Promise<Result<readonly WeddingVote[]>> {
      if (!isUuid(pollId)) return { ok: true, value: [] };
      const { data, error } = await votes()
        .select('*').eq('poll_id', pollId).order('cast_at', { ascending: true });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapVote(r as Row)) };
    },
  });
}
