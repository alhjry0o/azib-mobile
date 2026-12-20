import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import type { CreateOfferReportInput, OfferReport, OfferReportRepository, OfferReportStatus } from '../contracts/offer-report';
import type { ListQuery, PagedResult } from '../types';
import { getReport, insertReport, listReports, resolveRefusal, type ReportView } from './reports';

function toOfferReport(view: ReportView): OfferReport {
  return Object.freeze({
    id: view.id,
    createdAt: view.createdAt,
    updatedAt: view.updatedAt,
    dataOrigin: view.dataOrigin,
    offerId: view.targetId,
    reporterId: view.reporterId,
    reasonKey: view.reasonKey,
    detail: view.detail,
    status: view.status as OfferReportStatus,
    resolvedBy: view.resolvedBy,
    resolvedAt: view.resolvedAt,
    resolutionKey: view.resolutionKey,
  });
}

export function createSupabaseOfferReportRepository(client: SupabaseClient): OfferReportRepository {
  return Object.freeze({
    async getById(id: string): Promise<Result<OfferReport | null>> {
      const found = await getReport(client, id, ['offer']);
      if (!found.ok) return found;
      return { ok: true, value: found.value ? toOfferReport(found.value) : null };
    },
    async listByOffer(offerId: string): Promise<Result<readonly OfferReport[]>> {
      const listed = await listReports(client, ['offer'], offerId, { limit: 200 });
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.items.map(toOfferReport) };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<OfferReport>>> {
      const listed = await listReports(client, ['offer'], null, query);
      if (!listed.ok) return listed;
      const { total, limit, offset } = listed.value;
      return { ok: true, value: { items: listed.value.items.map(toOfferReport), total, limit, offset } };
    },
    async create(input: CreateOfferReportInput): Promise<Result<OfferReport>> {
      const uid = await currentUserId(client);
      const created = await insertReport(client, uid, {
        kind: 'offer',
        targetId: input.offerId,
        reporterId: input.reporterId,
        reasonKey: input.reasonKey,
        detail: input.detail,
      });
      if (!created.ok) return created;
      return { ok: true, value: toOfferReport(created.value) };
    },
    async updateStatus(
      _id: string, _status: OfferReportStatus, _actorId: string, _resolutionKey?: string | null,
    ): Promise<Result<OfferReport>> {
      return resolveRefusal();
    },
  });
}
