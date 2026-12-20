import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { baseOf, camelise, text, type Row } from '@/adapters/supabase/rows';
import type {
  CreateJobReportInput, JobEngagementRepository, JobReport, JobReportStatus, JobSave,
} from '../contracts/job-engagement';
import type { ListQuery, PagedResult } from '../types';
import { getReport, insertReport, listReports, resolveRefusal, type ReportView } from './reports';
import { assertSaver, listSavedItems, saveItem, unsaveItem } from './saved-items';

function toSave(row: Row): JobSave {
  const c = camelise(row);
  return Object.freeze({ ...baseOf(c), userId: text(c.userId), jobId: text(c.refId) });
}

function toReport(view: ReportView): JobReport {
  return Object.freeze({
    id: view.id,
    createdAt: view.createdAt,
    updatedAt: view.updatedAt,
    dataOrigin: view.dataOrigin,
    jobId: view.targetId,
    reporterId: view.reporterId,
    reasonKey: view.reasonKey,
    detail: view.detail,
    status: view.status as JobReportStatus,
    resolvedBy: view.resolvedBy,
    resolvedAt: view.resolvedAt,
    resolutionKey: view.resolutionKey,
  });
}

export function createSupabaseJobEngagementRepository(
  client: SupabaseClient,
): JobEngagementRepository {
  return Object.freeze({
    async save(userId: string, jobId: string): Promise<Result<JobSave>> {
      const uid = await currentUserId(client);
      const allowed = assertSaver(userId, uid);
      if (!allowed.ok) return allowed;
      const saved = await saveItem(client, 'job', userId, jobId);
      if (!saved.ok) return saved;
      return { ok: true, value: toSave(saved.value) };
    },
    async unsave(userId: string, jobId: string): Promise<Result<void>> {
      const uid = await currentUserId(client);
      const allowed = assertSaver(userId, uid);
      if (!allowed.ok) return allowed;
      return unsaveItem(client, 'job', userId, jobId);
    },
    async listSaved(userId: string): Promise<Result<readonly JobSave[]>> {
      const listed = await listSavedItems(client, 'job', userId);
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.map(toSave) };
    },
    async getReport(id: string): Promise<Result<JobReport | null>> {
      const found = await getReport(client, id, ['job']);
      if (!found.ok) return found;
      return { ok: true, value: found.value ? toReport(found.value) : null };
    },
    async listReportsByJob(jobId: string): Promise<Result<readonly JobReport[]>> {
      const listed = await listReports(client, ['job'], jobId, { limit: 200 });
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.items.map(toReport) };
    },
    async listReports(query?: ListQuery): Promise<Result<PagedResult<JobReport>>> {
      const listed = await listReports(client, ['job'], null, query);
      if (!listed.ok) return listed;
      const { total, limit, offset } = listed.value;
      return { ok: true, value: { items: listed.value.items.map(toReport), total, limit, offset } };
    },
    async createReport(input: CreateJobReportInput): Promise<Result<JobReport>> {
      const uid = await currentUserId(client);
      const created = await insertReport(client, uid, {
        kind: 'job',
        targetId: input.jobId,
        reporterId: input.reporterId,
        reasonKey: input.reasonKey,
        detail: input.detail,
      });
      if (!created.ok) return created;
      return { ok: true, value: toReport(created.value) };
    },
    async updateReportStatus(
      _id: string, _status: JobReportStatus, _actorId: string, _resolutionKey?: string | null,
    ): Promise<Result<JobReport>> {
      return resolveRefusal();
    },
  });
}
