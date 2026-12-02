// Pure preference resolution. Merges the legacy NotificationPrefs shape with
// the P16 channel/category structures. The clock is injected as minutes.
import type {
  NotificationChannelPrefs,
  NotificationPrefs,
  QuietHoursPrefs,
} from '@/stores/settings.store';
import { bypassesQuietHours, type NotificationPriority } from './priority';
import { isWithinQuietHours } from './quiet-hours';

export type NotificationCategoryKey =
  | 'assistance'
  | 'weddings'
  | 'marketplace'
  | 'jobs'
  | 'volunteers'
  | 'learn'
  | 'system';

export const NOTIFICATION_CATEGORIES: readonly NotificationCategoryKey[] = Object.freeze([
  'assistance',
  'weddings',
  'marketplace',
  'jobs',
  'volunteers',
  'learn',
  'system',
] as const);

/** Defaults for categories that did not exist in the P06 prefs shape. */
const EXTRA_DEFAULTS: Readonly<Record<string, boolean>> = {
  jobs: true,
  volunteers: true,
  learn: false,
  system: true,
};

export interface PreferenceInput {
  readonly master: NotificationPrefs;
  readonly channels: Readonly<Record<string, NotificationChannelPrefs>>;
  readonly extra: Readonly<Record<string, boolean>>;
  readonly quiet: QuietHoursPrefs;
  readonly category: NotificationCategoryKey;
  readonly priority: NotificationPriority;
  readonly minutes: number;
}

export interface ResolvedChannels {
  readonly inApp: boolean;
  readonly push: boolean;
}

export function isNotificationCategoryKey(value: string): value is NotificationCategoryKey {
  return (NOTIFICATION_CATEGORIES as readonly string[]).includes(value);
}

export function categoryEnabled(input: PreferenceInput): boolean {
  if (!input.master.enabled) return false;
  if (input.category === 'assistance') return input.master.assistance;
  if (input.category === 'weddings') return input.master.weddings;
  if (input.category === 'marketplace') return input.master.marketplace;
  const stored = input.extra[input.category];
  if (typeof stored === 'boolean') return stored;
  return EXTRA_DEFAULTS[input.category] ?? true;
}

export function resolveChannels(input: PreferenceInput): ResolvedChannels {
  if (!categoryEnabled(input)) return Object.freeze({ inApp: false, push: false });
  const stored = input.channels[input.category];
  const inApp = stored?.inApp ?? true;
  // Push is opt-in: absent preference means OFF.
  const push = stored?.push ?? false;
  const quiet = isWithinQuietHours(input.minutes, input.quiet);
  const pushAllowed = push && (!quiet || bypassesQuietHours(input.priority));
  return Object.freeze({ inApp, push: pushAllowed });
}

export function categoryLabelKey(category: NotificationCategoryKey): string {
  return `common:notifications.categories.${category}`;
}
