import {
  BudgetPlanSchema,
  CreateBudgetPlanInputSchema,
  UpdateBudgetPlanInputSchema,
} from '@/schemas/budget-plan';
import type {
  BudgetPlan,
  BudgetPlanRepository,
  CreateBudgetPlanInput,
  UpdateBudgetPlanInput,
} from '../contracts/budget-plan';
import { createPersistedMockRepository } from './persisted-factory';
import type { MockRepositoryOptions } from './profile';

export const BUDGET_PLAN_STORAGE_KEY = 'azib.budget-plans.v1';

export interface MockBudgetPlanOptions extends MockRepositoryOptions {
  /** Override to isolate instances (tests). Defaults to the stable app key. */
  readonly storageKey?: string;
}

export function createMockBudgetPlanRepository(
  options: MockBudgetPlanOptions = {},
): BudgetPlanRepository {
  return createPersistedMockRepository<BudgetPlan, CreateBudgetPlanInput, UpdateBudgetPlanInput>({
    idPrefix: 'mock-budget-plan',
    storageKey: options.storageKey ?? BUDGET_PLAN_STORAGE_KEY,
    schemaCreate: CreateBudgetPlanInputSchema,
    schemaUpdate: UpdateBudgetPlanInputSchema,
    schemaEntity: BudgetPlanSchema,
    ownerOf: (plan) => plan.ownerId,
    buildEntity: ({ id, input, nowIso }) => ({
      id,
      ownerId: input.ownerId,
      name: input.name,
      lines: input.lines ?? [],
      savedAmount: input.savedAmount ?? 0,
      targetDate: input.targetDate ?? null,
      currency: 'YER',
      createdAt: nowIso,
      updatedAt: nowIso,
      dataOrigin: 'demo',
    }),
    applyUpdate: ({ existing, patch, nowIso }) => ({
      ...existing,
      ...(patch.name !== undefined && { name: patch.name }),
      ...(patch.lines !== undefined && { lines: patch.lines }),
      ...(patch.savedAmount !== undefined && { savedAmount: patch.savedAmount }),
      ...(patch.targetDate !== undefined && { targetDate: patch.targetDate }),
      updatedAt: nowIso,
    }),
    delayMs: options.delayMs,
    forceErrorKind: options.forceErrorKind ?? null,
  });
}
