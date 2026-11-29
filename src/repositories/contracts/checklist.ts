import type { Result } from '@/core/result';
import type { CrudRepository, BaseEntity } from '../types';

export type ChecklistItemState = 'purchased' | 'available' | 'needed' | 'optional';

export interface ChecklistItem {
  readonly id: string;
  readonly labelKey?: string | null;
  readonly label?: string | null;
  readonly state: ChecklistItemState;
  /** Optional link to a budget line in one of the owner's plans. */
  readonly budgetLineId?: string | null;
}

export interface Checklist extends BaseEntity {
  readonly ownerId: string;
  /** Template key, e.g. 'essentials'. Content lives in .ts template modules. */
  readonly templateKey: string;
  readonly titleKey: string;
  readonly items: readonly ChecklistItem[];
}

export interface CreateChecklistInput {
  readonly ownerId: string;
  readonly templateKey: string;
  readonly titleKey: string;
  readonly items?: readonly ChecklistItem[];
}

export interface UpdateChecklistInput {
  readonly titleKey?: string;
  readonly items?: readonly ChecklistItem[];
}

export interface ChecklistRepository
  extends CrudRepository<Checklist, CreateChecklistInput, UpdateChecklistInput> {
  listByOwner(ownerId: string): Promise<Result<readonly Checklist[]>>;
  }
