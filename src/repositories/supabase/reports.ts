// Shared reports helper. ONE polymorphic table (kind + target_id) backs offer,
// souk and job reports. 0039 grants SELECT + column INSERT only: resolving a
// report is staff-only, so every updateStatus path refuses.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { forbidden, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type { ListQuery, PagedResult } from '../types';

export type ReportKind = 'offer' | 'souk_item' | 'souk_chat_message' | 'job';

export interface ReportView {
  readonly id: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly dataOrigin: 'demo' | 'real';
  readonly kind: ReportKind;
  readonly targetId: string;
  readonly reporterId: string;
  readonly reasonKey: string;
  readonly detail: string;
  readonly status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  readonly resolvedBy: string | null;
  readonly resolvedAt: string | null;
  readonly resolutionKey: string | null;
}

export function mapReport(row: Row): ReportView {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    kind: c.kind as ReportKind,
    targetId: text(c.targetId),
    reporterId: text(c.reporterId),
    reasonKey: text(c.reasonKey),
    detail: text(c.detail),
    status: c.status as ReportView['status'],
    resolvedBy: textOrNull(c.resolvedBy),
    resolvedAt: textOrNull(c.resolvedAt),
    resolutionKey: textOrNull(c.resolutionKey),
  });
}

export interface NewReport {
  readonly kind: ReportKind;
  readonly targetId: string;
  readonly reporterId: string;
  readonly reasonKey: string;
  readonly detail: string;
}

export async function insertReport(
  client: SupabaseClient,
  uid: string | null,
  input: NewReport,
): Promise<Result<ReportView>> {
  if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
  if (input.reporterId !== uid) return { ok: false, error: forbidden('NOT_REPORTER') };
  if (!isUuid(input.targetId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
  if (input.reasonKey.trim().length === 0 || typeof input.detail !== 'string') {
    return { ok: false, error: mapDbError({ code: '22023' }) };
  }
  const { data, error } = await client
    .from('reports')
    .insert({
      kind: input.kind,
      target_id: input.targetId,
      reporter_id: uid,
      reason_key: input.reasonKey,
      detail: input.detail,
      data_origin: 'real',
    })
    .select('*')
    .single();
  if (error || !data) return { ok: false, error: mapDbError(error) };
  return { ok: true, value: mapReport(data as Row) };
}

export async function getReport(
  client: SupabaseClient,
  id: string,
  kinds: readonly ReportKind[],
): Promise<Result<ReportView | null>> {
  if (!isUuid(id)) return { ok: true, value: null };
  const { data, error } = await client
    .from('reports').select('*').eq('id', id).in('kind', kinds as string[]).maybeSingle();
  if (error) return { ok: false, error: mapDbError(error) };
  return { ok: true, value: data ? mapReport(data as Row) : null };
}

export async function listReports(
  client: SupabaseClient,
  kinds: readonly ReportKind[],
  targetId: string | null,
  query?: ListQuery,
): Promise<Result<PagedResult<ReportView>>> {
  const { limit, offset } = rangeOf(query);
  let request = client.from('reports').select('*', { count: 'exact' }).in('kind', kinds as string[]);
  if (targetId !== null) {
    if (!isUuid(targetId)) return { ok: true, value: page([], 0, limit, offset) };
    request = request.eq('target_id', targetId);
  }
  const { data, error, count } = await request
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) return { ok: false, error: mapDbError(error) };
  return { ok: true, value: page((data ?? []).map((r) => mapReport(r as Row)), count ?? 0, limit, offset) };
}

/** Kept so the three adapters share one refusal code. */
export function resolveRefusal(): Result<never> {
  return { ok: false, error: forbidden('REPORT_RESOLUTION_STAFF_ONLY') };
}

export { strings };
