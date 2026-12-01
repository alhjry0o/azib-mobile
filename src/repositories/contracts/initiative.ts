import type { Result } from '@/core/result';
import type { BaseEntity, ListQuery, PagedResult } from '../types';

// Marriage-facilitation charter. Commitment is OPTIONAL and withdrawable.
// Name display is a SEPARATE consent. No ranking, no badges, no family scoring.
export interface InitiativeCommitment extends BaseEntity {
  readonly initiativeKey: string;
  readonly userId: string;
  /** Clause keys the user explicitly acknowledged. */
  readonly clauseKeys: readonly string[];
  readonly consentedAt: string;
  readonly withdrawnAt: string | null;
  readonly nameDisplayConsent: boolean;
  readonly nameDisplayConsentedAt: string | null;
  readonly nameDisplayWithdrawnAt: string | null;
}

export interface CreateInitiativeCommitmentInput {
  readonly initiativeKey: string;
  readonly userId: string;
  readonly clauseKeys: readonly string[];
}

export interface UpdateInitiativeCommitmentInput {
  readonly withdrawnAt?: string | null;
  readonly nameDisplayConsent?: boolean;
  readonly nameDisplayConsentedAt?: string | null;
  readonly nameDisplayWithdrawnAt?: string | null;
}

export interface InitiativeRepository {
  getById(id: string): Promise<Result<InitiativeCommitment | null>>;
  listByInitiative(initiativeKey: string): Promise<Result<readonly InitiativeCommitment[]>>;
  listByUser(userId: string): Promise<Result<readonly InitiativeCommitment[]>>;
  list(query?: ListQuery): Promise<Result<PagedResult<InitiativeCommitment>>>;
  create(input: CreateInitiativeCommitmentInput): Promise<Result<InitiativeCommitment>>;
  update(id: string, input: UpdateInitiativeCommitmentInput): Promise<Result<InitiativeCommitment>>;
}
