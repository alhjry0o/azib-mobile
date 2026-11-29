import {
  ChecklistSchema,
  CreateChecklistInputSchema,
  UpdateChecklistInputSchema,
} from '@/schemas/checklist';
import type {
  Checklist,
  ChecklistRepository,
  CreateChecklistInput,
  UpdateChecklistInput,
} from '../contracts/checklist';
import { createPersistedMockRepository } from './persisted-factory';
import type { MockRepositoryOptions } from './profile';

export const CHECKLIST_STORAGE_KEY = 'azib.checklists.v1';

export interface MockChecklistOptions extends MockRepositoryOptions {
  readonly storageKey?: string;
}

export function createMockChecklistRepository(
  options: MockChecklistOptions = {},
): ChecklistRepository {
  return createPersistedMockRepository<Checklist, CreateChecklistInput, UpdateChecklistInput>({
    idPrefix: 'mock-checklist',
    storageKey: options.storageKey ?? CHECKLIST_STORAGE_KEY,
    schemaCreate: CreateChecklistInputSchema,
    schemaUpdate: UpdateChecklistInputSchema,
    schemaEntity: ChecklistSchema,
    ownerOf: (checklist) => checklist.ownerId,
    buildEntity: ({ id, input, nowIso }) => ({
      id,
      ownerId: input.ownerId,
      templateKey: input.templateKey,
      titleKey: input.titleKey,
      items: input.items ?? [],
      createdAt: nowIso,
      updatedAt: nowIso,
      dataOrigin: 'demo',
    }),
    applyUpdate: ({ existing, patch, nowIso }) => ({
      ...existing,
      ...(patch.titleKey !== undefined && { titleKey: patch.titleKey }),
      ...(patch.items !== undefined && { items: patch.items }),
      updatedAt: nowIso,
    }),
    delayMs: options.delayMs,
    forceErrorKind: options.forceErrorKind ?? null,
  });
}
