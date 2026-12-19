// audit_logs is layer 0 (aal2 + staff permission). The app may only APPEND its
// own events through append_my_audit, which stamps the actor server-side.
// DECLARED: createdAt/updatedAt are the CLIENT-observed acknowledgement time —
// the server stamp is not readable by the app. AuditSink only needs { id }.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, mapDbError, notConnected } from '@/adapters/supabase/errors';
import { text, type Row } from '@/adapters/supabase/rows';
import type { AuditEntry, AuditRepository, CreateAuditEntryInput } from '../contracts/audit';
import type { ListQuery, PagedResult } from '../types';

export function createSupabaseAuditRepository(client: SupabaseClient): AuditRepository {
  return Object.freeze({
    async getById(_id: string): Promise<Result<AuditEntry | null>> {
      return { ok: false, error: notConnected('AUDIT_READ_STAFF_ONLY') };
    },
    async list(_query?: ListQuery): Promise<Result<PagedResult<AuditEntry>>> {
      return { ok: false, error: notConnected('AUDIT_READ_STAFF_ONLY') };
    },
    async append(input: CreateAuditEntryInput): Promise<Result<AuditEntry>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (input.actorId !== uid) return { ok: false, error: forbidden('AUDIT_ACTOR_FORBIDDEN') };
      const { data, error } = await client.rpc('append_my_audit', {
        p_action: input.action,
        p_target: input.target,
        p_meta: (input.meta ?? {}) as Row,
      });
      if (error) return { ok: false, error: mapDbError(error) };
      const observed = new Date().toISOString();
      return {
        ok: true,
        value: Object.freeze({
          id: text(data),
          actorId: uid,
          action: input.action,
          target: input.target,
          meta: input.meta ?? {},
          createdAt: observed,
          updatedAt: observed,
          dataOrigin: 'real' as const,
        }),
      };
    },
  });
}
