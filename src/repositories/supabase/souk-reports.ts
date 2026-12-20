// DECLARED: reports has ONE polymorphic target column. For a chat-message
// report the item id is not stored, so itemId is '' (unknown), never invented.
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import type {
  CreateSoukReportInput, SoukReport, SoukReportRepository, SoukReportStatus, SoukReportTargetKind,
} from '../contracts/souk-report';
import type { ListQuery, PagedResult } from '../types';
import { getReport, insertReport, listReports, resolveRefusal, type ReportKind, type ReportView } from './reports';

const KINDS: readonly ReportKind[] = Object.freeze(['souk_item', 'souk_chat_message']);

function toSoukReport(view: ReportView): SoukReport {
  const targetKind: SoukReportTargetKind = view.kind === 'souk_item' ? 'item' : 'chat_message';
  return Object.freeze({
    id: view.id,
    createdAt: view.createdAt,
    updatedAt: view.updatedAt,
    dataOrigin: view.dataOrigin,
    itemId: view.kind === 'souk_item' ? view.targetId : '',
    targetKind,
    targetId: view.targetId,
    reporterId: view.reporterId,
    reasonKey: view.reasonKey,
    detail: view.detail,
    status: view.status as SoukReportStatus,
    resolvedBy: view.resolvedBy,
    resolvedAt: view.resolvedAt,
    resolutionKey: view.resolutionKey,
  });
}

export function createSupabaseSoukReportRepository(client: SupabaseClient): SoukReportRepository {
  return Object.freeze({
    async getById(id: string): Promise<Result<SoukReport | null>> {
      const found = await getReport(client, id, KINDS);
      if (!found.ok) return found;
      return { ok: true, value: found.value ? toSoukReport(found.value) : null };
    },
    async listByItem(itemId: string): Promise<Result<readonly SoukReport[]>> {
      const listed = await listReports(client, ['souk_item'], itemId, { limit: 200 });
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.items.map(toSoukReport) };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<SoukReport>>> {
      const listed = await listReports(client, KINDS, null, query);
      if (!listed.ok) return listed;
      const { total, limit, offset } = listed.value;
      return { ok: true, value: { items: listed.value.items.map(toSoukReport), total, limit, offset } };
    },
    async create(input: CreateSoukReportInput): Promise<Result<SoukReport>> {
      const uid = await currentUserId(client);
      const created = await insertReport(client, uid, {
        kind: input.targetKind === 'item' ? 'souk_item' : 'souk_chat_message',
        targetId: input.targetId,
        reporterId: input.reporterId,
        reasonKey: input.reasonKey,
        detail: input.detail,
      });
      if (!created.ok) return created;
      return { ok: true, value: toSoukReport(created.value) };
    },
    async updateStatus(
      _id: string, _status: SoukReportStatus, _actorId: string, _resolutionKey?: string | null,
    ): Promise<Result<SoukReport>> {
      return resolveRefusal();
    },
  });
}
