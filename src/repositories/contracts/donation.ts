import type { Result } from '@/core/result';
import type {
  DonationActor,
  DonationEvent,
  DonationStatus,
} from '@/contracts-vendor/enums/donation';
import type { AppendOnlyRepository, BaseEntity, ListQuery, PagedResult } from '../types';

// M2.3: the vocabulary moved into the contracts boundary. Names are re-exported
// unchanged; 'confirmed' still NEVER implies 'verified'.
export type { DonationActor, DonationEvent, DonationStatus };

export interface Donation extends BaseEntity {
  readonly donorId: string;
  readonly amount: number;
  readonly currency: 'YER';
  readonly status: DonationStatus;
  readonly note: string | null;
  readonly programId?: string | null;
  /** Hides the donor from public/report surfaces. */
  readonly anonymous?: boolean;
  /** Same key + same donor ⇒ the same intent (no duplicate). */
  readonly idempotencyKey?: string | null;
  readonly providerReference?: string | null;
  /** Minted ONLY when the donation reaches 'verified'. */
  readonly receiptNumber?: string | null;
  readonly verifiedAt?: string | null;
  readonly verifiedBy?: string | null;
}
export interface CreateDonationInput {
  readonly donorId: string;
  readonly amount: number;
  readonly note?: string | null;
  readonly programId?: string | null;
  readonly anonymous?: boolean;
  readonly idempotencyKey?: string | null;
}
export interface DonationRepository extends AppendOnlyRepository<Donation, CreateDonationInput> {
  listByDonor(donorId: string): Promise<Result<PagedResult<Donation>>>;
  list(query?: ListQuery): Promise<Result<PagedResult<Donation>>>;
  /**
   * P09.1 — applies a lifecycle event. Persistence only: the transition is
   * validated by the finance service through the pure machine (ADR-0027).
   */
  advance(id: string, event: DonationEvent, actor: DonationActor): Promise<Result<Donation>>;
}
