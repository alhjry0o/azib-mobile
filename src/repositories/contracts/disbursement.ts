import type { Result } from '@/core/result';
import type {
  DisbursementActor,
  DisbursementEvent,
  DisbursementStatus,
} from '@/contracts-vendor/enums/disbursement';
import type { AppendOnlyRepository, BaseEntity, ListQuery, PagedResult } from '../types';

// M2.3: the vocabulary moved into the contracts boundary so the pure machine
// can live there. Names are re-exported unchanged for every existing consumer.
export type { DisbursementActor, DisbursementEvent, DisbursementStatus };

export interface Disbursement extends BaseEntity {
  readonly applicationId: string;
  readonly amount: number;
  readonly currency: 'YER';
  readonly status: DisbursementStatus;
  readonly providerReference: string | null;
  readonly makerId?: string | null;
  readonly checkerId?: string | null;
  readonly approvedAt?: string | null;
  readonly paidAt?: string | null;
  readonly beneficiaryConfirmedAt?: string | null;
  readonly rejectionReasonKey?: string | null;
  readonly disputeNote?: string | null;
}
export interface CreateDisbursementInput {
  readonly applicationId: string;
  readonly amount: number;
  readonly makerId?: string | null;
}
export interface DisbursementRepository
  extends AppendOnlyRepository<Disbursement, CreateDisbursementInput> {
  listByApplication(applicationId: string): Promise<Result<PagedResult<Disbursement>>>;
  list(query?: ListQuery): Promise<Result<PagedResult<Disbursement>>>;
  /** P09.1 — persistence only; the finance service enforces the machine. */
  advance(
    id: string,
    event: DisbursementEvent,
    actor: DisbursementActor,
  ): Promise<Result<Disbursement>>;
}
