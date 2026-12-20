import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, isNoRows, mapDbError } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import { jsonArray } from './json';
import type {
  BudgetItem, BudgetVersion, CreateAgreementInput, CreateBudgetItemInput,
  CreateBudgetVersionInput, CreateServiceRequestInput, MemberCustomShare, MemberWeight,
  ServiceRequest, ServiceRequestStatus, ShareApproval, UpdateBudgetVersionInput,
  WeddingAgreement, WeddingBudgetRepository,
} from '../contracts/wedding-budget';

/** status / adopted_at are server-owned (0039). */
const VERSION_FORBIDDEN: readonly (keyof UpdateBudgetVersionInput)[] = Object.freeze([
  'status', 'adoptedAt',
]);

function mapVersion(row: Row): BudgetVersion {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    groupId: text(c.groupId),
    version: Number(c.version ?? 0),
    status: c.status as BudgetVersion['status'],
    splitMode: c.splitMode as BudgetVersion['splitMode'],
    weights: jsonArray<MemberWeight>(c.weights),
    customShares: jsonArray<MemberCustomShare>(c.customShares),
    adoptedAt: textOrNull(c.adoptedAt),
  });
}

function mapItem(row: Row): BudgetItem {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    versionId: text(c.versionId),
    groupId: text(c.groupId),
    category: c.category as BudgetItem['category'],
    labelKey: text(c.labelKey),
    amount: Number(c.amount ?? 0),
    scope: c.scope as BudgetItem['scope'],
    memberId: textOrNull(c.memberId),
    offerId: textOrNull(c.offerId),
  });
}

function mapApproval(row: Row): ShareApproval {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    versionId: text(c.versionId),
    userId: text(c.userId),
    approved: c.approved === true,
    approvedAt: textOrNull(c.approvedAt),
  });
}

function mapAgreement(row: Row): WeddingAgreement {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    groupId: text(c.groupId),
    versionId: text(c.versionId),
    summaryKey: text(c.summaryKey),
    acknowledgements: strings(c.acknowledgements),
  });
}

function mapServiceRequest(row: Row): ServiceRequest {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    groupId: text(c.groupId),
    partnerId: text(c.partnerId),
    categoryKey: text(c.categoryKey),
    message: text(c.message),
    status: c.status as ServiceRequestStatus,
    reply: textOrNull(c.reply),
    decidedAt: textOrNull(c.decidedAt),
  });
}

export function createSupabaseWeddingBudgetRepository(
  client: SupabaseClient,
): WeddingBudgetRepository {
  const versions = () => client.from('wedding_budgets');
  const items = () => client.from('wedding_budget_items');
  const shares = () => client.from('wedding_shares');
  const agreements = () => client.from('wedding_agreements');
  const services = () => client.from('wedding_service_requests');
  return Object.freeze({
    async getVersion(id: string): Promise<Result<BudgetVersion | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await versions().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? mapVersion(data as Row) : null };
    },
    async listVersions(groupId: string): Promise<Result<readonly BudgetVersion[]>> {
      if (!isUuid(groupId)) return { ok: true, value: [] };
      const { data, error } = await versions()
        .select('*').eq('group_id', groupId).order('version', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapVersion(r as Row)) };
    },
    async createVersion(input: CreateBudgetVersionInput): Promise<Result<BudgetVersion>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (!isUuid(input.groupId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      if (!Number.isInteger(input.version) || input.version <= 0) {
        return { ok: false, error: mapDbError({ code: '22023' }) };
      }
      const { data, error } = await versions()
        .insert({
          group_id: input.groupId,
          version: input.version,
          split_mode: input.splitMode,
          weights: input.weights ?? [],
          custom_shares: input.customShares ?? [],
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapVersion(data as Row) };
    },
    async updateVersion(
      id: string, input: UpdateBudgetVersionInput,
    ): Promise<Result<BudgetVersion>> {
      for (const field of VERSION_FORBIDDEN) {
        if (input[field] !== undefined) {
          return { ok: false, error: forbidden('BUDGET_VERSION_FIELD_WRITE_FORBIDDEN') };
        }
      }
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const patch: Row = { updated_at: new Date().toISOString() };
      if (input.splitMode !== undefined) patch.split_mode = input.splitMode;
      if (input.weights !== undefined) patch.weights = input.weights;
      if (input.customShares !== undefined) patch.custom_shares = input.customShares;
      const { data, error } = await versions().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: mapVersion(data as Row) };
    },
    async listItems(versionId: string): Promise<Result<readonly BudgetItem[]>> {
      if (!isUuid(versionId)) return { ok: true, value: [] };
      const { data, error } = await items()
        .select('*').eq('version_id', versionId).order('created_at', { ascending: true });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapItem(r as Row)) };
    },
    async addItem(input: CreateBudgetItemInput): Promise<Result<BudgetItem>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (!isUuid(input.versionId) || !isUuid(input.groupId)) {
        return { ok: false, error: mapDbError({ code: '22P02' }) };
      }
      if (!Number.isInteger(input.amount) || input.amount < 0) {
        return { ok: false, error: mapDbError({ code: '22023' }) };
      }
      const { data, error } = await items()
        .insert({
          version_id: input.versionId,
          group_id: input.groupId,
          category: input.category,
          label_key: input.labelKey,
          amount: input.amount,
          scope: input.scope,
          member_id: input.memberId ?? null,
          offer_id: input.offerId ?? null,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapItem(data as Row) };
    },
    /** DELETE is explicitly granted (0039) — budget lines are not vital records. */
    async removeItem(id: string): Promise<Result<void>> {
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const { error } = await items().delete().eq('id', id);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },
    async listApprovals(versionId: string): Promise<Result<readonly ShareApproval[]>> {
      if (!isUuid(versionId)) return { ok: true, value: [] };
      const { data, error } = await shares().select('*').eq('version_id', versionId);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapApproval(r as Row)) };
    },
    /** unique(version_id, user_id): approving twice updates the same row. */
    async approveShare(versionId: string, userId: string): Promise<Result<ShareApproval>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (userId !== uid) return { ok: false, error: forbidden('NOT_SHARE_OWNER') };
      if (!isUuid(versionId)) return { ok: false, error: mapDbError({ code: '22P02' }) };
      const found = await shares()
        .select('*').eq('version_id', versionId).eq('user_id', uid).maybeSingle();
      if (found.error && !isNoRows(found.error)) {
        return { ok: false, error: mapDbError(found.error) };
      }
      const now = new Date().toISOString();
      if (found.data) {
        const { data, error } = await shares()
          .update({ approved: true, approved_at: now, updated_at: now })
          .eq('id', String((found.data as Row).id)).select('*').maybeSingle();
        if (error) return { ok: false, error: mapDbError(error) };
        if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
        return { ok: true, value: mapApproval(data as Row) };
      }
      const { data, error } = await shares()
        .insert({
          version_id: versionId, user_id: uid, approved: true, approved_at: now, data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapApproval(data as Row) };
    },
    async getAgreement(id: string): Promise<Result<WeddingAgreement | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await agreements().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? mapAgreement(data as Row) : null };
    },
    async listAgreements(groupId: string): Promise<Result<readonly WeddingAgreement[]>> {
      if (!isUuid(groupId)) return { ok: true, value: [] };
      const { data, error } = await agreements()
        .select('*').eq('group_id', groupId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapAgreement(r as Row)) };
    },
    async createAgreement(input: CreateAgreementInput): Promise<Result<WeddingAgreement>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (!isUuid(input.groupId) || !isUuid(input.versionId)) {
        return { ok: false, error: mapDbError({ code: '22P02' }) };
      }
      const { data, error } = await agreements()
        .insert({
          group_id: input.groupId,
          version_id: input.versionId,
          summary_key: input.summaryKey,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapAgreement(data as Row) };
    },
    /** Idempotent append to a uuid[] — the only client-writable column here. */
    async acknowledgeAgreement(id: string, userId: string): Promise<Result<WeddingAgreement>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (userId !== uid) return { ok: false, error: forbidden('NOT_ACKNOWLEDGER') };
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const found = await agreements().select('*').eq('id', id).maybeSingle();
      if (found.error) return { ok: false, error: mapDbError(found.error) };
      if (!found.data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const current = mapAgreement(found.data as Row);
      if (current.acknowledgements.includes(uid)) return { ok: true, value: current };
      const { data, error } = await agreements()
        .update({
          acknowledgements: [...current.acknowledgements, uid],
          updated_at: new Date().toISOString(),
        })
        .eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: mapAgreement(data as Row) };
    },
    async listServiceRequests(groupId: string): Promise<Result<readonly ServiceRequest[]>> {
      if (!isUuid(groupId)) return { ok: true, value: [] };
      const { data, error } = await services()
        .select('*').eq('group_id', groupId).order('created_at', { ascending: false });
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => mapServiceRequest(r as Row)) };
    },
    async createServiceRequest(input: CreateServiceRequestInput): Promise<Result<ServiceRequest>> {
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (!isUuid(input.groupId) || !isUuid(input.partnerId)) {
        return { ok: false, error: mapDbError({ code: '22P02' }) };
      }
      if (input.message.trim().length === 0) {
        return { ok: false, error: mapDbError({ code: '22023' }) };
      }
      const { data, error } = await services()
        .insert({
          group_id: input.groupId,
          partner_id: input.partnerId,
          category_key: input.categoryKey,
          message: input.message,
          data_origin: 'real',
        })
        .select('*').single();
      if (error || !data) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: mapServiceRequest(data as Row) };
    },
    /**
     * DECLARED: `status` is a required parameter but is NOT client-writable
     * (0039 grants reply/decided_at only). A reply-only path is unreachable
     * through this contract, so the whole call refuses honestly.
     */
    async updateServiceRequest(
      _id: string, _status: ServiceRequestStatus, _reply?: string | null,
    ): Promise<Result<ServiceRequest>> {
      return { ok: false, error: forbidden('SERVICE_REQUEST_STATUS_WRITE_FORBIDDEN') };
    },
  });
}
