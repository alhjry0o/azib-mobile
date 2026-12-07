// Finance donation vocabulary. Moved verbatim from the repository contract.
// 'confirmed' NEVER implies 'verified' — verification is a separate stage.
export type DonationStatus =
  | 'pending'
  | 'confirmed'
  | 'declined'
  | 'intent_created'
  | 'provider_pending'
  | 'provider_confirmed'
  | 'verified'
  | 'cancelled';

/** Workflow actor. The client may only ever act as 'donor'. */
export type DonationActor = 'donor' | 'provider' | 'finance_officer' | 'system';

export type DonationEvent =
  | { readonly type: 'handoff'; readonly providerReference: string }
  | { readonly type: 'provider_confirm'; readonly providerReference: string }
  | { readonly type: 'provider_decline' }
  | { readonly type: 'verify'; readonly verifiedBy: string; readonly receiptNumber: string }
  | { readonly type: 'verification_decline'; readonly verifiedBy: string }
  | { readonly type: 'cancel' };
