// charter_pledges. No delete in the contract: withdrawal is a timestamp that
// preserves the trail (ADR-0105). unique(initiative_key, user_id) makes the
// pledge idempotent at the database level.
import type { Result } from '@/core/result';
import {
  CreateInitiativeCommitmentInputSchema, UpdateInitiativeCommitmentInputSchema,
} from '@/schemas/initiative';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { forbidden, isNoRows, mapDbError, validation } from '@/adapters/supabase/errors';
import { baseOf, camelise, isUuid, page, rangeOf, strings, text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type {
  CreateInitiativeCommitmentInput, InitiativeCommitment, InitiativeRepository,
  UpdateInitiativeCommitmentInput,
} from '../contracts/initiative';
import type { ListQuery, PagedResult } from '../types';

function map(row: Row): InitiativeCommitment {
  const c = camelise(row);
  return Object.freeze({
    ...baseOf(c),
    initiativeKey: text(c.initiativeKey),
    userId: text(c.userId),
    clauseKeys: strings(c.clauseKeys),
    consentedAt: text(c.consentedAt),
    withdrawnAt: textOrNull(c.withdrawnAt),
    nameDisplayConsent: c.nameDisplayConsent === true,
    nameDisplayConsentedAt: textOrNull(c.nameDisplayConsentedAt),
    nameDisplayWithdrawnAt: textOrNull(c.nameDisplayWithdrawnAt),
  });
}

export function createSupabaseInitiativeRepository(client: SupabaseClient): InitiativeRepository {
  const table = () => client.from('charter_pledges');
  const find = async (key: string, userId: string): Promise<Result<Row | null>> => {
    const { data, error } = await table()
      .select('*').eq('initiative_key', key).eq('user_id', userId).maybeSingle();
    if (error && !isNoRows(error)) return { ok: false, error: mapDbError(error) };
    return { ok: true, value: (data as Row | null) ?? null };
  };
  return Object.freeze({
    async getById(id: string): Promise<Result<InitiativeCommitment | null>> {
      if (!isUuid(id)) return { ok: true, value: null };
      const { data, error } = await table().select('*').eq('id', id).maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: data ? map(data as Row) : null };
    },
    async listByInitiative(initiativeKey: string): Promise<Result<readonly InitiativeCommitment[]>> {
      if (initiativeKey.trim().length === 0) return { ok: true, value: [] };
      // RLS is owner-scoped, so this returns the caller's own pledge only.
      const { data, error } = await table().select('*').eq('initiative_key', initiativeKey);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async listByUser(userId: string): Promise<Result<readonly InitiativeCommitment[]>> {
      if (!isUuid(userId)) return { ok: true, value: [] };
      const { data, error } = await table().select('*').eq('user_id', userId);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: (data ?? []).map((r) => map(r as Row)) };
    },
    async list(query?: ListQuery): Promise<Result<PagedResult<InitiativeCommitment>>> {
      const { limit, offset } = rangeOf(query);
      const { data, error, count } = await table()
        .select('*', { count: 'exact' }).range(offset, offset + limit - 1);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: page((data ?? []).map((r) => map(r as Row)), count ?? 0, limit, offset) };
    },
    async create(input: CreateInitiativeCommitmentInput): Promise<Result<InitiativeCommitment>> {
      const parsed = CreateInitiativeCommitmentInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_COMMITMENT', parsed.error) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: forbidden('NO_SESSION') };
      if (parsed.data.userId !== uid) return { ok: false, error: forbidden('NOT_PLEDGE_OWNER') };
      const existing = await find(parsed.data.initiativeKey, uid);
      if (!existing.ok) return existing;
      // Idempotent: an existing pledge (even withdrawn) is returned as-is.
      if (existing.value) return { ok: true, value: map(existing.value) };
      const { data, error } = await table()
        .insert({
          initiative_key: parsed.data.initiativeKey,
          user_id: uid,
          clause_keys: parsed.data.clauseKeys,
          data_origin: 'real',
        })
        .select('*').single();
      if (error) {
        if ((error as { code?: string }).code === '23505') {
          const again = await find(parsed.data.initiativeKey, uid);
          if (!again.ok) return again;
          if (again.value) return { ok: true, value: map(again.value) };
        }
        return { ok: false, error: mapDbError(error) };
      }
      return { ok: true, value: map(data as Row) };
    },
    async update(
      id: string, input: UpdateInitiativeCommitmentInput,
    ): Promise<Result<InitiativeCommitment>> {
      const parsed = UpdateInitiativeCommitmentInputSchema.safeParse(input);
      if (!parsed.success) return { ok: false, error: validation('INVALID_COMMITMENT', parsed.error) };
      if (!isUuid(id)) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      const p = parsed.data;
      const patch: Row = { updated_at: new Date().toISOString() };
      if (p.withdrawnAt !== undefined) patch.withdrawn_at = p.withdrawnAt;
      if (p.nameDisplayConsent !== undefined) patch.name_display_consent = p.nameDisplayConsent;
      if (p.nameDisplayConsentedAt !== undefined) patch.name_display_consented_at = p.nameDisplayConsentedAt;
      if (p.nameDisplayWithdrawnAt !== undefined) patch.name_display_withdrawn_at = p.nameDisplayWithdrawnAt;
      const { data, error } = await table().update(patch).eq('id', id).select('*').maybeSingle();
      if (error) return { ok: false, error: mapDbError(error) };
      if (!data) return { ok: false, error: mapDbError({ code: 'PGRST116' }) };
      return { ok: true, value: map(data as Row) };
    },
  });
}
