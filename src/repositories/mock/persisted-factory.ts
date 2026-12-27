// Offline-first CRUD mock (P14, D-3). Used ONLY by budget plans and checklists:
// the repository stays the single source of truth (ADR-0002), works without
// network, and is swapped for a Supabase adapter in P18. No Zustand for data
// that syncs.
//
// P20 (#100): persistence moved from plaintext AsyncStorage to encrypted
// SecureStore chunks via secure-persistence (native). Web keeps AsyncStorage
// (declared). Write order is unchanged: persist FIRST, then commit to memory —
// a failed write never leaves a half-applied state. Corrupt payloads are ignored
// (start empty); a storage rejection is surfaced as an AppError, never swallowed.
import type { ZodType } from 'zod';
import type { MockRepositoryOptions } from './profile';
import { AppError, toAppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type { BaseEntity, CrudRepository, ListQuery, PagedResult } from '../types';
import { createSecureJsonStore, type SecureJsonStore } from './secure-persistence';

export interface PersistedCrudRepository<T extends BaseEntity, TCreate, TUpdate>
  extends CrudRepository<T, TCreate, TUpdate> {
  listByOwner(ownerId: string): Promise<Result<readonly T[]>>;
}

export interface PersistedFactoryOptions<T extends BaseEntity, TCreate, TUpdate> {
  readonly idPrefix: string;
  /** Stable storage key. Override in tests to isolate instances. */
  readonly storageKey: string;
  readonly schemaCreate: ZodType<TCreate>;
  readonly schemaUpdate: ZodType<TUpdate>;
  /** Validates records read back from storage; invalid ones are dropped. */
  readonly schemaEntity: ZodType<T>;
  readonly ownerOf: (entity: T) => string;
  readonly buildEntity: (args: { id: string; input: TCreate; nowIso: string }) => T;
  readonly applyUpdate: (args: { existing: T; patch: TUpdate; nowIso: string }) => T;
  readonly delayMs?: number;
  readonly forceErrorKind?: MockRepositoryOptions['forceErrorKind'];
  /** Injectable for tests; defaults to the platform-aware secure store. */
  readonly store?: SecureJsonStore;
}

export function createPersistedMockRepository<T extends BaseEntity, TCreate, TUpdate>(
  options: PersistedFactoryOptions<T, TCreate, TUpdate>,
): PersistedCrudRepository<T, TCreate, TUpdate> {
  const {
    idPrefix,
    storageKey,
    schemaCreate,
    schemaUpdate,
    schemaEntity,
    ownerOf,
    buildEntity,
    applyUpdate,
  } = options;
  const delayMs = options.delayMs ?? 0;
  const forceErrorKind = options.forceErrorKind ?? null;
  const store = options.store ?? createSecureJsonStore();

  const byId = new Map<string, T>();
  let loaded = false;
  let counter = 0;

  async function simulate(): Promise<AppError | null> {
    if (delayMs > 0) await new Promise<void>((r) => setTimeout(r, delayMs));
    if (forceErrorKind) return AppError.fromKind(forceErrorKind, { code: 'MOCK_FORCED_ERROR' });
    return null;
  }

  async function load(): Promise<AppError | null> {
    if (loaded) return null;
    const rawResult = await store.read(storageKey);
    if (!rawResult.ok) return rawResult.error;
    const raw = rawResult.value;
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const candidate of parsed) {
            const result = schemaEntity.safeParse(candidate);
            if (result.success) byId.set(result.data.id, result.data);
          }
        }
      } catch {
        // Corrupt JSON: start empty rather than crash a personal tool.
      }
    }
    loaded = true;
    return null;
  }

  async function persist(next: ReadonlyMap<string, T>): Promise<AppError | null> {
    const written = await store.write(storageKey, JSON.stringify(Array.from(next.values())));
    return written.ok ? null : written.error;
  }

  function commit(next: ReadonlyMap<string, T>): void {
    byId.clear();
    for (const [key, value] of next) byId.set(key, value);
  }

  return Object.freeze({
    async getById(id: string): Promise<Result<T | null>> {
      const failure = await simulate();
      if (failure) return { ok: false, error: failure };
      const readError = await load();
      if (readError) return { ok: false, error: readError };
      return ok(byId.get(id) ?? null);
    },

    async list(query?: ListQuery): Promise<Result<PagedResult<T>>> {
      const failure = await simulate();
      if (failure) return { ok: false, error: failure };
      const readError = await load();
      if (readError) return { ok: false, error: readError };
      const limit = query?.limit ?? 20;
      const offset = query?.offset ?? 0;
      const all = Array.from(byId.values());
      return ok({ items: all.slice(offset, offset + limit), total: all.length, limit, offset });
    },

    async listByOwner(ownerId: string): Promise<Result<readonly T[]>> {
      const failure = await simulate();
      if (failure) return { ok: false, error: failure };
      const readError = await load();
      if (readError) return { ok: false, error: readError };
      if (!ownerId) return ok([]);
      return ok(Array.from(byId.values()).filter((entity) => ownerOf(entity) === ownerId));
    },

    async create(input: TCreate): Promise<Result<T>> {
      const parsed = schemaCreate.safeParse(input);
      if (!parsed.success) {
        return { ok: false, error: AppError.validation({ cause: parsed.error }) };
      }
      const failure = await simulate();
      if (failure) return { ok: false, error: failure };
      const readError = await load();
      if (readError) return { ok: false, error: readError };
      counter += 1;
      const id = `${idPrefix}-${Date.now()}-${counter}`;
      const entity = buildEntity({ id, input: parsed.data, nowIso: new Date().toISOString() });
      const next = new Map(byId);
      next.set(id, entity);
      const writeError = await persist(next);
      if (writeError) return { ok: false, error: writeError };
      commit(next);
      return ok(entity);
    },

    async update(id: string, patch: TUpdate): Promise<Result<T>> {
      const parsed = schemaUpdate.safeParse(patch);
      if (!parsed.success) {
        return { ok: false, error: AppError.validation({ cause: parsed.error }) };
      }
      const failure = await simulate();
      if (failure) return { ok: false, error: failure };
      const readError = await load();
      if (readError) return { ok: false, error: readError };
      const existing = byId.get(id);
      if (!existing) {
        return { ok: false, error: AppError.notFound({ code: 'NOT_FOUND' }) };
      }
      const updated = applyUpdate({
        existing,
        patch: parsed.data,
        nowIso: new Date().toISOString(),
      });
      const next = new Map(byId);
      next.set(id, updated);
      const writeError = await persist(next);
      if (writeError) return { ok: false, error: writeError };
      commit(next);
      return ok(updated);
    },

    async delete(id: string): Promise<Result<void>> {
      const failure = await simulate();
      if (failure) return { ok: false, error: failure };
      const readError = await load();
      if (readError) return { ok: false, error: readError };
      const next = new Map(byId);
      next.delete(id);
      const writeError = await persist(next);
      if (writeError) return { ok: false, error: writeError };
      commit(next);
      return ok(undefined);
    },
  });
}
