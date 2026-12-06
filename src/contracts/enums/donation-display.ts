// Donation display category (HRD M2 §6). An intent is NEVER 'confirmed'.
// 'declined' and 'cancelled' keep their own keys (owner decision D-7).
export type DonationDisplayCategory = 'pledged' | 'confirmed' | 'declined' | 'cancelled';

export const DONATION_DISPLAY_CATEGORIES: readonly DonationDisplayCategory[] = Object.freeze([
  'pledged',
  'confirmed',
  'declined',
  'cancelled',
] as const);

export function donationDisplayCategory(donationStatus: string): DonationDisplayCategory {
  switch (donationStatus) {
    case 'intent_created':
    case 'provider_pending':
    case 'provider_confirmed':
      return 'pledged';
    case 'verified':
      return 'confirmed';
    case 'declined':
      return 'declined';
    case 'cancelled':
      return 'cancelled';
    default:
      // Unknown legacy values are never presented as received money.
      return 'pledged';
  }
}

export function donationDisplayKey(donationStatus: string): string {
  return `assistance:finance.display.${donationDisplayCategory(donationStatus)}`;
}
