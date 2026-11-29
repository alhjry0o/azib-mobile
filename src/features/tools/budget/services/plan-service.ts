// Personal budget plans. Ownership is enforced HERE, before any write.
// Amounts are user-entered estimates in whole YER — never built-in prices.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type {
  BudgetLine,
  BudgetPlan,
  BudgetPlanRepository,
  PlanCategory,
} from '@/repositories/contracts/budget-plan';
import { isPlanCategory, isSafeAmount, makeCustomLine } from '../state';

export interface PlanDeps {
  readonly plans: BudgetPlanRepository;
}

async function loadOwned(
  deps: PlanDeps,
  planId: string,
  ownerId: string,
): Promise<Result<BudgetPlan>> {
  if (!ownerId) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
  const found = await deps.plans.getById(planId);
  if (!found.ok) return found;
  const plan = found.value;
  if (!plan) return { ok: false, error: AppError.notFound({ code: 'PLAN_NOT_FOUND' }) };
  if (plan.ownerId !== ownerId) {
    return { ok: false, error: AppError.forbidden({ code: 'NOT_PLAN_OWNER' }) };
  }
  return ok(plan);
}

function assertName(name: string): Result<string> {
  const trimmed = name.trim();
  if (trimmed.length === 0 || trimmed.length > 120) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_NAME' }) };
  }
  return ok(trimmed);
}

export async function createPlan(
  deps: PlanDeps,
  ownerId: string,
  name: string,
): Promise<Result<BudgetPlan>> {
  if (!ownerId) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
  const parsed = assertName(name);
  if (!parsed.ok) return parsed;
  return deps.plans.create({ ownerId, name: parsed.value, lines: [], savedAmount: 0 });
}

export async function renamePlan(
  deps: PlanDeps,
  planId: string,
  ownerId: string,
  name: string,
): Promise<Result<BudgetPlan>> {
  const owned = await loadOwned(deps, planId, ownerId);
  if (!owned.ok) return owned;
  const parsed = assertName(name);
  if (!parsed.ok) return parsed;
  return deps.plans.update(planId, { name: parsed.value });
}

export async function deletePlan(
  deps: PlanDeps,
  planId: string,
  ownerId: string,
): Promise<Result<void>> {
  const owned = await loadOwned(deps, planId, ownerId);
  if (!owned.ok) return owned;
  return deps.plans.delete(planId);
}

export interface AddLineInput {
  readonly category: PlanCategory;
  readonly label: string;
  readonly amount: number;
}

export async function addLine(
  deps: PlanDeps,
  planId: string,
  ownerId: string,
  input: AddLineInput,
): Promise<Result<BudgetPlan>> {
  const owned = await loadOwned(deps, planId, ownerId);
  if (!owned.ok) return owned;
  const plan = owned.value;
  if (plan.lines.length >= 60) {
    return { ok: false, error: AppError.conflict({ code: 'LINE_LIMIT' }) };
  }
  if (!isPlanCategory(input.category)) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_CATEGORY' }) };
  }
  const id = `l-${Date.now()}-${plan.lines.length}`;
  const base = makeCustomLine(id, input.label, input.amount);
  if (!base.ok) return base;
  const line: BudgetLine = Object.freeze({ ...base.value, category: input.category });
  return deps.plans.update(planId, { lines: [...plan.lines, line] });
}

export async function updateLineAmount(
  deps: PlanDeps,
  planId: string,
  ownerId: string,
  lineId: string,
  amount: number,
): Promise<Result<BudgetPlan>> {
  const owned = await loadOwned(deps, planId, ownerId);
  if (!owned.ok) return owned;
  const plan = owned.value;
  if (!isSafeAmount(amount)) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_AMOUNT' }) };
  }
  if (!plan.lines.some((line) => line.id === lineId)) {
    return { ok: false, error: AppError.notFound({ code: 'LINE_NOT_FOUND' }) };
  }
  return deps.plans.update(planId, {
    lines: plan.lines.map((line) => (line.id === lineId ? { ...line, amount } : line)),
  });
}

export async function removeLine(
  deps: PlanDeps,
  planId: string,
  ownerId: string,
  lineId: string,
): Promise<Result<BudgetPlan>> {
  const owned = await loadOwned(deps, planId, ownerId);
  if (!owned.ok) return owned;
  const plan = owned.value;
  if (!plan.lines.some((line) => line.id === lineId)) {
    return { ok: false, error: AppError.notFound({ code: 'LINE_NOT_FOUND' }) };
  }
  return deps.plans.update(planId, { lines: plan.lines.filter((line) => line.id !== lineId) });
}

export async function setSavedAmount(
  deps: PlanDeps,
  planId: string,
  ownerId: string,
  amount: number,
): Promise<Result<BudgetPlan>> {
  const owned = await loadOwned(deps, planId, ownerId);
  if (!owned.ok) return owned;
  if (!isSafeAmount(amount)) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_AMOUNT' }) };
  }
  return deps.plans.update(planId, { savedAmount: amount });
}

export async function setTargetDate(
  deps: PlanDeps,
  planId: string,
  ownerId: string,
  targetDate: string | null,
): Promise<Result<BudgetPlan>> {
  const owned = await loadOwned(deps, planId, ownerId);
  if (!owned.ok) return owned;
  if (targetDate !== null && Number.isNaN(Date.parse(targetDate))) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_DATE' }) };
  }
  return deps.plans.update(planId, { targetDate });
}
