import type { Result } from '@/core/result';
import type { BaseEntity, ListQuery, PagedResult } from '../types';

export type InAppNotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface InAppNotification extends BaseEntity {
  readonly userId: string;
  readonly titleKey: string;
  readonly bodyKey: string;
  readonly read: boolean;
  /** P16.1 — additive, all optional so P03/P10 seeds and tests stay valid. */
  readonly type?: string | null;
  readonly priority?: InAppNotificationPriority | null;
  readonly category?: string | null;
  readonly deepLink?: string | null;
  /** i18n interpolation params: keys and opaque ids only, never PII. */
  readonly bodyParams?: Readonly<Record<string, string>> | null;
}

/** P10.1 — additive: in-app notifications can now be created. */
export interface CreateInAppNotificationInput {
  readonly userId: string;
  readonly titleKey: string;
  readonly bodyKey: string;
  readonly type?: string | null;
  readonly priority?: InAppNotificationPriority | null;
  readonly category?: string | null;
  readonly deepLink?: string | null;
  readonly bodyParams?: Readonly<Record<string, string>> | null;
}

export interface NotificationRepository {
  getById(id: string): Promise<Result<InAppNotification | null>>;
  list(query?: ListQuery): Promise<Result<PagedResult<InAppNotification>>>;
  create(input: CreateInAppNotificationInput): Promise<Result<InAppNotification>>;
  markRead(id: string): Promise<Result<InAppNotification>>;
  delete(id: string): Promise<Result<void>>;
}
