// Preparation checklists. Ownership enforced before any write.
// Templates carry i18n keys only — no prices, no Arabic literals.
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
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
