import type { Result } from '@/core/result';
import type { CrudRepository, BaseEntity } from '../types';

// P14: personal wedding budget plans. Amounts are USER-ENTERED estimates in
// whole YER — never built-in prices presented as facts (HRD P14 §3).
// Named PlanCategory (not BudgetCategory) to avoid a barrel name collision
// with wedding-budget's BudgetCategory (ADR-0086 lesson).
export type PlanCategory =
  | 'mahr'
  | 'housing'
  | 'furniture'
  | 'appliances'
  | 'clothing'
  | 'gold'
  | 'ceremony'
  | 'photography'
  | 'hospitality'
  | 'extra';

export interface BudgetLine {
  readonly id: string;
  readonly category: PlanCategory;
  /** Template-driven label (i18n key). */
  readonly labelKey?: string | null;
  /** User-authored label for custom lines. */
  readonly label?: string | null;
  /** Whole YER, safe integer, non-negative. */
  readonly amount: number;
}

export interface BudgetPlan extends BaseEntity {
  readonly ownerId: string;
  readonly name: string;
  readonly lines: readonly BudgetLine[];
  readonly savedAmount: number;
  /** ISO 8601 target date for the savings plan; null means no plan. */
  readonly targetDate: string | null;
  readonly currency: 'YER';
}

export interface CreateBudgetPlanInput {
  readonly ownerId: string;
  readonly name: string;
  readonly lines?: readonly BudgetLine[];
  readonly savedAmount?: number;
  readonly targetDate?: string | null;
}

export interface UpdateBudgetPlanInput {
  readonly name?: string;
  readonly lines?: readonly BudgetLine[];
  readonly savedAmount?: number;
  readonly targetDate?: string | null;
}

export interface BudgetPlanRepository
  extends CrudRepository<BudgetPlan, CreateBudgetPlanInput, UpdateBudgetPlanInput> {
  /** Owner-scoped read. Callers must never expose another owner's plans. */
  listByOwner(ownerId: string): Promise<Result<readonly BudgetPlan[]>>;
  }
