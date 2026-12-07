// Finance disbursement vocabulary. Moved verbatim from the repository contract
// so the pure machine can live inside the boundary (M2.3).
// 'confirmed' means BENEFICIARY confirmation. A recorded payment is
// 'paid_recorded'. 'disputed' and 'rejected' are working finance states and
// are deliberately kept — the unified admin axis is a projection, not a replacement.
export type DisbursementStatus =
  | 'pending'
  | 'proposed'
  | 'approved'
  | 'paid_recorded'
  | 'confirmed'
  | 'disputed'
  | 'rejected';

export type DisbursementActor = 'maker' | 'checker' | 'finance_officer' | 'beneficiary' | 'system';

export type DisbursementEvent =
  | { readonly type: 'approve'; readonly checkerId: string }
  | { readonly type: 'reject'; readonly checkerId: string; readonly reasonKey: string }
  | { readonly type: 'record_payment'; readonly providerReference: string }
  | { readonly type: 're_record_payment'; readonly providerReference: string }
  | { readonly type: 'beneficiary_confirm' }
  | { readonly type: 'beneficiary_dispute'; readonly note: string };
