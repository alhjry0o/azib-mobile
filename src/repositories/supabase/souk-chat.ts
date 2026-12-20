// Realtime: souk_messages ONLY (published in 0042), wait:true via the corrected
// helper. The contract's listener receives the FULL list, so every change
// re-reads the thread. No initial emit — the hook already holds the list.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, notConnected } from '@/adapters/supabase/errors';
import { subscribeToTable } from '@/adapters/supabase/realtime';
import { baseOf, camelise, isUuid, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  SendSoukMessageInput, SoukChatListener, SoukChatMessage, SoukChatRepository,
} from '../contracts/souk-chat';

function map(row: Row): SoukChatMessage {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    requestId: text(c.requestId),
    authorId: text(c.authorId),
    text: text(c.text),
    status: c.status as SoukChatMessage['status'],
    reportedBy: strings(c.reportedBy),
    removedBy: textOrNull(c.removedBy),
  });
}

export function createSupabaseSoukChatRepository(client: SupabaseClient): SoukChatRepository {
  const table = () => client.from('souk_messages');

  async function listMessages(requestId: string): Promise<Result<readonly SoukChatMessage[]>> {
    if (!isUuid(requestId)) return { ok: true, value: [] };
    const { data, error } = await table()
      .select('*').eq('request_id', requestId).order('created_at', { ascending: true });
    if (error) return { ok: false, error: mapDbError(error) };
    return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
  }

  return Object.freeze({
    listMessages,
    async sendMessage(input: SendSoukMessageInput): Promise<Result<SoukChatMessage>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.authorId !== uid) return { ok: false, error: forbidden('NOT_MESSAGE_AUTHOR') };
      if (!isUuid(input.requestId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      if (input.text.trim().length === 0) return { ok: false, error: mapDbError({ code: '22023' }) };
      // RLS souk_messages_insert additionally requires souk_request_party.
      const { data, error } = await table()
        .insert({ request_id: input.requestId, author_id: uid, text: input.text, data_origin: 'real' })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: map(data as Row) };
    },
    /**
    * DECLARED OPEN ITEM: 0039 grants UPDATE(reported_by) but 0038 has NO UPDATE
    * policy on souk_messages, so PostgREST matches zero rows. The moderation path
    * that DOES work is soukReports.create(kind='souk_chat_message'). Refuse honestly
    * here instead of returning a fake success or widening a grant.
    */
    async reportMessage(_id: string, _userId: string): Promise<Result<SoukChatMessage>> {
    return { ok: false, error: notConnected('SOUK_MESSAGE_REPORT_POLICY_MISSING') };
    },
    /** status / removed_by have no client grant (0039). */
    async removeMessage(_id: string, _moderatorId: string): Promise<Result<SoukChatMessage>> {
      return { ok: false, error: forbidden('MESSAGE_REMOVAL_STAFF_ONLY') };
    },
    subscribe(requestId: string, listener: SoukChatListener): () => void {
      if (!isUuid(requestId)) return () => {};
      const emit = (): void => {
        void (async () => {
          const listed = await listMessages(requestId);
          if (listed.ok) listener(listed.value);
        })();
      };
      return subscribeToTable(client, 'souk_messages', `request_id=eq.${requestId}`, emit);
    },
  });
}
