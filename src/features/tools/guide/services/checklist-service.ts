// Preparation checklists. Ownership enforced before any write.
// Templates carry i18n keys only — no prices, no Arabic literals.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import type { BudgetPlanRepository } from '@/repositories/contracts/budget-plan';
import type {
  Checklist,
  ChecklistItem,
  ChecklistRepository,
} from '@/repositories/contracts/checklist';
import { getChecklistTemplate } from '../templates';
import { isChecklistItemState, nextItemState } from '../state/item-state';

export interface ChecklistDeps {
  readonly checklists: ChecklistRepository;
}

/** Additive: linking needs to verify the budget line belongs to the owner. */
export interface ChecklistLinkDeps extends ChecklistDeps {
  readonly plans: BudgetPlanRepository;
}

async function loadOwned(
  deps: ChecklistDeps,
  checklistId: string,
  ownerId: string,
): Promise<Result<Checklist>> {
  if (!ownerId) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
  const found = await deps.checklists.getById(checklistId);
  if (!found.ok) return found;
  const checklist = found.value;
  if (!checklist) {
    return { ok: false, error: AppError.notFound({ code: 'CHECKLIST_NOT_FOUND' }) };
  }
  if (checklist.ownerId !== ownerId) {
    return { ok: false, error: AppError.forbidden({ code: 'NOT_CHECKLIST_OWNER' }) };
  }
  return ok(checklist);
}

export async function createFromTemplate(
  deps: ChecklistDeps,
  ownerId: string,
  templateKey: string,
): Promise<Result<Checklist>> {
  if (!ownerId) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
  const template = getChecklistTemplate(templateKey);
  if (!template) {
    return { ok: false, error: AppError.notFound({ code: 'TEMPLATE_NOT_FOUND' }) };
  }
  const items: readonly ChecklistItem[] = Object.freeze(
    template.items.map((entry) =>
      Object.freeze({
        id: entry.id,
        labelKey: entry.labelKey,
        label: null,
        state: 'needed' as const,
        budgetLineId: null,
      }),
    ),
  );
  return deps.checklists.create({
    ownerId,
    templateKey: template.key,
    titleKey: template.titleKey,
    items,
  });
}

export async function cycleItemState(
  deps: ChecklistDeps,
  checklistId: string,
  ownerId: string,
  itemId: string,
): Promise<Result<Checklist>> {
  const owned = await loadOwned(deps, checklistId, ownerId);
  if (!owned.ok) return owned;
  const checklist = owned.value;
  const target = checklist.items.find((item) => item.id === itemId);
  if (!target) return { ok: false, error: AppError.notFound({ code: 'ITEM_NOT_FOUND' }) };
  if (!isChecklistItemState(target.state)) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_ITEM_STATE' }) };
  }
  const next = nextItemState(target.state);
  return deps.checklists.update(checklistId, {
    items: checklist.items.map((item) => (item.id === itemId ? { ...item, state: next } : item)),
  });
}

export async function deleteChecklist(
  deps: ChecklistDeps,
  checklistId: string,
  ownerId: string,
): Promise<Result<void>> {
  const owned = await loadOwned(deps, checklistId, ownerId);
  if (!owned.ok) return owned;
  return deps.checklists.delete(checklistId);
}

/** User-authored item. No price is ever attached to a checklist item. */
export async function addCustomItem(
  deps: ChecklistDeps,
  checklistId: string,
  ownerId: string,
  label: string,
): Promise<Result<Checklist>> {
  const owned = await loadOwned(deps, checklistId, ownerId);
  if (!owned.ok) return owned;
  const checklist = owned.value;
  const trimmed = label.trim();
  if (trimmed.length === 0 || trimmed.length > 120) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_ITEM_LABEL' }) };
  }
  if (checklist.items.length >= 120) {
    return { ok: false, error: AppError.conflict({ code: 'ITEM_LIMIT' }) };
  }
  const id = `custom-${Date.now()}-${checklist.items.length}`;
  const item: ChecklistItem = Object.freeze({
    id,
    labelKey: null,
    label: trimmed,
    state: 'needed' as const,
    budgetLineId: null,
  });
  return deps.checklists.update(checklistId, { items: [...checklist.items, item] });
}

export async function removeChecklistItem(
  deps: ChecklistDeps,
  checklistId: string,
  ownerId: string,
  itemId: string,
): Promise<Result<Checklist>> {
  const owned = await loadOwned(deps, checklistId, ownerId);
  if (!owned.ok) return owned;
  const checklist = owned.value;
  if (!checklist.items.some((item) => item.id === itemId)) {
    return { ok: false, error: AppError.notFound({ code: 'ITEM_NOT_FOUND' }) };
  }
  return deps.checklists.update(checklistId, {
    items: checklist.items.filter((item) => item.id !== itemId),
  });
}

/**
 * Link an item to a budget line. The line MUST belong to one of the owner's
 * own plans — never to another user's plan.
 */
export async function linkItemToBudgetLine(
  deps: ChecklistLinkDeps,
  checklistId: string,
  ownerId: string,
  itemId: string,
  budgetLineId: string | null,
): Promise<Result<Checklist>> {
  const owned = await loadOwned(deps, checklistId, ownerId);
  if (!owned.ok) return owned;
  const checklist = owned.value;
  if (!checklist.items.some((item) => item.id === itemId)) {
    return { ok: false, error: AppError.notFound({ code: 'ITEM_NOT_FOUND' }) };
  }
  if (budgetLineId !== null) {
    const plans = await deps.plans.listByOwner(ownerId);
    if (!plans.ok) return plans;
    const found = plans.value.some((plan) =>
      plan.lines.some((line) => line.id === budgetLineId),
    );
    if (!found) {
      return { ok: false, error: AppError.notFound({ code: 'BUDGET_LINE_NOT_FOUND' }) };
    }
  }
  return deps.checklists.update(checklistId, {
    items: checklist.items.map((item) =>
      item.id === itemId ? { ...item, budgetLineId } : item,
    ),
  });
}
