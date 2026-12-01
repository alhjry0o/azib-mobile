import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import {
  CreateInitiativeCommitmentInputSchema,
  UpdateInitiativeCommitmentInputSchema,
} from '@/schemas/initiative';
import type {
  CreateInitiativeCommitmentInput,
  InitiativeCommitment,
  InitiativeRepository,
  UpdateInitiativeCommitmentInput,
} from '../contracts/initiative';
import type { ListQuery, PagedResult } from '../types';
import type { MockRepositoryOptions } from './profile';

export function createMockInitiativeRepository(
  options: MockRepositoryOptions = {},
): InitiativeRepository {
  const { delayMs = 0, forceErrorKind = null } = options;
  const byId = new Map<string, InitiativeCommitment>();
  let counter = 0;

  async function simulate(): Promise<AppError | null> {
    if (delayMs > 0) await new Promise<void>((r) => setTimeout(r, delayMs));
    if (forceErrorKind) return AppError.fromKind(forceErrorKind, { code: 'MOCK_FORCED_ERROR' });
    return null;
  }

  return Object.freeze({
    async getById(id: string): Promise<Result<InitiativeCommitment | null>> {
      const f = await simulate();
      if (f) return { ok: false, error: f };
      return ok(byId.get(id) ?? null);
    },

    async listByInitiative(key: string): Promise<Result<readonly InitiativeCommitment[]>> {
      const f = await simulate();
      if (f) return { ok: false, error: f };
      return ok(Array.from(byId.values()).filter((c) => c.initiativeKey === key));
    },

    async listByUser(userId: string): Promise<Result<readonly InitiativeCommitment[]>> {
      const f = await simulate();
      if (f) return { ok: false, error: f };
      return ok(Array.from(byId.values()).filter((c) => c.userId === userId));
    },

    async list(query?: ListQuery): Promise<Result<PagedResult<InitiativeCommitment>>> {
      const f = await simulate();
      if (f) return { ok: false, error: f };
      const limit = query?.limit ?? 20;
      const offset = query?.offset ?? 0;
      const all = Array.from(byId.values());
      return ok({ items: all.slice(offset, offset + limit), total: all.length, limit, offset });
    },

    async create(
      input: CreateInitiativeCommitmentInput,
    ): Promise<Result<InitiativeCommitment>> {
      const parsed = CreateInitiativeCommitmentInputSchema.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: AppError.validation({ cause: parsed.error }) };
      }
      const f = await simulate();
      if (f) return { ok: false, error: f };
      counter += 1;
      const now = new Date().toISOString();
      const record: InitiativeCommitment = Object.freeze({
        id: `mock-initiative-${Date.now()}-${counter}`,
        initiativeKey: parsed.data.initiativeKey,
        userId: parsed.data.userId,
        clauseKeys: Object.freeze([...parsed.data.clauseKeys]),
        consentedAt: now,
        withdrawnAt: null,
        nameDisplayConsent: false,
        nameDisplayConsentedAt: null,
        nameDisplayWithdrawnAt: null,
        createdAt: now,
        updatedAt: now,
        dataOrigin: 'demo' as const,
      });
      byId.set(record.id, record);
      return ok(record);
    },

    async update(
      id: string,
      input: UpdateInitiativeCommitmentInput,
    ): Promise<Result<InitiativeCommitment>> {
      const parsed = UpdateInitiativeCommitmentInputSchema.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: AppError.validation({ cause: parsed.error }) };
      }
      const f = await simulate();
      if (f) return { ok: false, error: f };
      const existing = byId.get(id);
      if (!existing) {
        return { ok: false, error: AppError.notFound({ code: 'COMMITMENT_NOT_FOUND' }) };
      }
      const updated: InitiativeCommitment = Object.freeze({
        ...existing,
        ...(parsed.data.withdrawnAt !== undefined && { withdrawnAt: parsed.data.withdrawnAt }),
        ...(parsed.data.nameDisplayConsent !== undefined && {
          nameDisplayConsent: parsed.data.nameDisplayConsent,
        }),
        ...(parsed.data.nameDisplayConsentedAt !== undefined && {
          nameDisplayConsentedAt: parsed.data.nameDisplayConsentedAt,
        }),
        ...(parsed.data.nameDisplayWithdrawnAt !== undefined && {
          nameDisplayWithdrawnAt: parsed.data.nameDisplayWithdrawnAt,
        }),
        updatedAt: new Date().toISOString(),
      });
      byId.set(id, updated);
      return ok(updated);
    },
  });
}
