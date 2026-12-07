// Domain event bus types. Payloads carry IDENTIFIERS and I18N KEYS ONLY.
// No names, no amounts, no phones, no free text (AGENT_RULES §1 #20).
export const DOMAIN_EVENT_TYPES = [
  'application.status_updated',
  // M2.2: renamed with the unified status axis. The i18n template keys keep
  // the `infoRequested` spelling on purpose — display keys are not statuses.
  'application.info_required',
  'application.approved',
  'application.rejected',
  'offer.published',
  'offer.expired',
  'wedding.invitation',
  'wedding.poll_opened',
  'wedding.date_changed',
  'wedding.budget_updated',
  'volunteer.task_assigned',
  'system.announcement',
  'souk.request_received',
  'souk.request_accepted',
  'souk.request_rejected',
  'souk.handover_completed',
] as const;
export type DomainEventType = (typeof DOMAIN_EVENT_TYPES)[number];

/** Keys and opaque ids only: no spaces, no '@', no Arabic free text. */
export const SAFE_PARAM_RE = /^[A-Za-z0-9_.:-]+$/;

export interface DomainEvent {
  readonly type: DomainEventType;
  /** Recipient user id. The bus never broadcasts to "everyone". */
  readonly userId: string;
  /** Opaque id of the subject entity. */
  readonly entityId: string;
  /** ISO 8601. Injected by the publisher, never read from a clock here. */
  readonly occurredAt: string;
  readonly params?: Readonly<Record<string, string>>;
}

export function isDomainEventType(value: string): value is DomainEventType {
  return (DOMAIN_EVENT_TYPES as readonly string[]).includes(value);
}

/** Every param value must be a key or an opaque id. */
export function hasSafeParams(params: Readonly<Record<string, string>> | undefined): boolean {
  if (!params) return true;
  for (const [key, value] of Object.entries(params)) {
    if (!SAFE_PARAM_RE.test(key)) return false;
    if (typeof value !== 'string' || value.length === 0 || value.length > 200) return false;
    if (!SAFE_PARAM_RE.test(value)) return false;
  }
  return true;
}
