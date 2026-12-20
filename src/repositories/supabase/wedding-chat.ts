// Realtime: wedding_messages IS published (0042), wait:true via the corrected
// helper. The listener receives the FULL list, so every change re-reads the
// thread. No initial emit — the hook already holds the list.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, isNoRows, mapDbError, notConnected } from '@/adapters/supabase/errors';
import { subscribeToTable } from '@/adapters/supabase/realtime';
import { baseOf, camelise, isUuid, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  ChatListener, ChatMessage, ChatMute, SendChatMessageInput, WeddingChatRepository,
} from '../contracts/wedding-chat';

function mapMessage(row: Row): ChatMessage {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    groupId: text(c.groupId),
    authorId: text(c.authorId),
    text: text(c.text),
    status: c.status as ChatMessage['status'],
    reportedBy: strings(c.reportedBy),
    removedBy: textOrNull(c.removedBy),
  });
}

function mapMute(row: Row): ChatMute {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    groupId: text(c.groupId),
    userId: text(c.userId),
    mutedBy: text(c.mutedBy),
    until: textOrNull(c.until),
  });
}

export function createSupabaseWeddingChatRepository(
  client: SupabaseClient,
): WeddingChatRepository {
  const messages = () => client.from('wedding_messages');
  const mutes = () => client.from('wedding_mutes');

  async function listMessages(groupId: string): Promise<Result<readonly ChatMessage[]>> {
    if (!isUuid(groupId)) return { ok: true, value: [] };
    const { data, error } = await messages()
      .select('*').eq('group_id', groupId).order('created_at', { ascending: true });
    if (error) return { ok: false, error: mapDbError(error) };
    return { ok: true, value: (data ?? []).map((r) => mapMessage(r as Row)) };
  }

  return Object.freeze({
    listMessages,
    async sendMessage(input: SendChatMessageInput): Promise<Result<ChatMessage>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.authorId !== uid) return { ok: false, error: forbidden('NOT_MESSAGE_AUTHOR') };
      if (!isUuid(input.groupId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      if (input.text.trim().length === 0) return { ok: false, error: mapDbError({ code: '22023' }) };
      const { data, error } = await messages()
        .insert({ group_id: input.groupId, author_id: uid, text: input.text, data_origin: 'real' })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapMessage(data as Row) };
    },
    /**
     * DECLARED OPEN ITEM: 0039 grants UPDATE(reported_by, updated_at) but 0038
     * has NO UPDATE policy on wedding_messages, so PostgREST matches zero rows.
     * Same defect as souk_messages (P18b.2). Refuse honestly; no grant widened.
     */
    async reportMessage(_id: string, _userId: string): Promise<Result<ChatMessage>> {
      return { ok: false, error: notConnected('WEDDING_MESSAGE_REPORT_POLICY_MISSING') };
    },
    /** status / removed_by have no client grant (0039). */
    async removeMessage(_id: string, _moderatorId: string): Promise<Result<ChatMessage>> {
      return { ok: false, error: forbidden('MESSAGE_REMOVAL_STAFF_ONLY') };
    },
    async listMutes(groupId: string): Promise<Result<readonly ChatMute[]>> {
      if (!isUuid(groupId)) return { ok: true, value: [] };
      const { data, error } = await mutes().select('*').eq('group_id', groupId);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapMute(r as Row)) };
    },
    /** unique(group_id, user_id): re-muting updates the same row. */
    async muteMember(
      groupId: string, userId: string, mutedBy: string, until?: string | null,
    ): Promise<Result<ChatMute>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (mutedBy !== uid) return { ok: false, error: forbidden('NOT_MUTER') };
      if (!isUuid(groupId) || !isUuid(userId)) {
        return { ok: false, error: mapDbError({ code: '22P02' }) };
      }
      const found = await mutes()
        .select('*').eq('group_id', groupId).eq('user_id', userId).maybeSingle();
      if (found.error && !isNoRows(found.error)) {
        return { ok: false, error: mapDbError(found.error) };
      }
      if (found.data) {
        const { data, error } = await mutes()
          .update({ until: until ?? null, updated_at: new Date().toISOString() })
          .eq('id', String((found.data as Row).id)).select('*').maybeSingle();
        if (error) return { ok: false, error: mapDbError(error) };
        if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
        return { ok: true, value: mapMute(data as Row) };
      }
      const { data, error } = await mutes()
        .insert({
          group_id: groupId, user_id: userId, muted_by: uid, until: until ?? null, data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapMute(data as Row) };
    },
    /** DELETE granted; the unique constraint means exactly one mute is lifted. */
    async unmuteMember(groupId: string, userId: string): Promise<Result<void>> {
      if (!isUuid(groupId) || !isUuid(userId)) {
        return { ok: false, error: mapDbError({ code: '22P02' }) };
      }
      const { error } = await mutes().delete().eq('group_id', groupId).eq('user_id', userId);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
    /** 0039 grants NO DELETE on wedding_messages: retention is server-side. */
    async purgeOlderThan(_groupId: string, _cutoffIso: string): Promise<Result<number>> {
      return { ok: false, error: forbidden('CHAT_RETENTION_SERVER_ONLY') };
    },
    subscribe(groupId: string, listener: ChatListener): () => void {
      if (!isUuid(groupId)) return () => {};
      const emit = (): void => {
        void (async () => {
          const listed = await listMessages(groupId);
          if (listed.ok) listener(listed.value);
        })();
      };
      return subscribeToTable(client, 'wedding_messages', `group_id=eq.${groupId}`, emit);
    },
  });
}
