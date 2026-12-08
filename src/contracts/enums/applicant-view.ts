// Simplified applicant-facing display key (HRD M2 §5).
// It REUSES the existing display keys so the visible wording never changes and
// the legacy round-trip holds. Internal detail (committee_review) is never shown.
//
// NOTE: the returned strings are i18n DISPLAY keys that intentionally keep the
// pre-M2 wording (owner decision D-8). They are not status literals.
import type { ApplicationStatus } from './application-status';
import type { AppealStatus, DisbursementStatus } from './axes';

const PREFIX = 'assistance:workflow.status.';

export function toApplicantView(
  status: ApplicationStatus,
  appeal: AppealStatus,
  disbursement: DisbursementStatus,
): string {
  switch (status) {
    case 'draft':
      return `${PREFIX}draft`;
    case 'submitted':
      return `${PREFIX}submitted`;
    case 'under_review':
    case 'committee_review':
      return `${PREFIX}in_review`;
    case 'info_required':
      return `${PREFIX}info_requested`;
    case 'approved':
      if (disbursement === 'none') return `${PREFIX}approved`;
      // P17.2: a confirmed receipt must never read as "still disbursing".
      if (disbursement === 'confirmed') return `${PREFIX}disbursed`;
      return `${PREFIX}disbursing`;
    case 'rejected':
      if (appeal === 'open') return `${PREFIX}appealed`;
      if (appeal === 'resolved') return `${PREFIX}appeal_resolved`;
      return `${PREFIX}rejected`;
    case 'waitlisted':
      return `${PREFIX}waitlisted`;
    case 'suspended':
      return `${PREFIX}suspended`;
    case 'withdrawn':
      return `${PREFIX}cancelled`;
    case 'closed':
      if (disbursement === 'confirmed') return `${PREFIX}completed`;
      if (disbursement === 'paid_recorded') return `${PREFIX}disbursed`;
      if (disbursement === 'proposed' || disbursement === 'approved') {
        return `${PREFIX}disbursing`;
      }
      return `${PREFIX}closed`;
    default:
      return `${PREFIX}in_review`;
  }
}
