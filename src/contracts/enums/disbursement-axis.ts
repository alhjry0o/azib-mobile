// Projects the WORKING finance disbursement vocabulary onto the unified admin
// axis, and derives the application-level axis from ALL of its disbursements.
// Pure + relative imports only, so this file copies verbatim into azib-contracts.
import type { DisbursementStatus as FinanceDisbursementStatus } from './disbursement';
import type { DisbursementStatus as AxisDisbursementStatus } from './axes';

const RANK: Readonly<Record<AxisDisbursementStatus, number>> = {
  none: 0,
  proposed: 1,
  approved: 2,
  paid_recorded: 3,
  confirmed: 4,
};

/**
 * Explicit projection of one row. The unified axis has no 'disputed'/'rejected':
 *  - rejected  ⇒ null (ignored: it consumes no cap and represents no live money)
 *  - disputed  ⇒ 'approved' (LOSSY: a contest returns the row to financial
 *                review; the dispute detail stays on the disbursement screen)
 *  - pending   ⇒ 'proposed' (legacy alias, same as the machine)
 */
export function projectDisbursementRow(
  status: FinanceDisbursementStatus,
): AxisDisbursementStatus | null {
  switch (status) {
    case 'rejected':
      return null;
    case 'disputed':
      return 'approved';
    case 'pending':
    case 'proposed':
      return 'proposed';
    case 'approved':
      return 'approved';
    case 'paid_recorded':
      return 'paid_recorded';
    case 'confirmed':
      return 'confirmed';
    default:
      return null;
  }
}

/**
 * The application axis reflects the LEAST advanced live row, so the app never
 * claims a confirmed receipt while any live disbursement is still unconfirmed.
 * No live rows ⇒ 'none'.
 */
export function deriveDisbursementAxis(
  rows: readonly { readonly status: FinanceDisbursementStatus }[],
): AxisDisbursementStatus {
  let least: AxisDisbursementStatus = 'none';
  let seen = false;
  for (const row of rows) {
    const projected = projectDisbursementRow(row.status);
    if (projected === null) continue;
    if (!seen || RANK[projected] < RANK[least]) {
      least = projected;
      seen = true;
    }
  }
  return seen ? least : 'none';
}
