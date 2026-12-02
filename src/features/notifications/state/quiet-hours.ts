// Pure quiet-hours logic. "HH:MM" text only; the clock is INJECTED as
// minutes-of-day by the caller. No Date construction here.
import type { QuietHoursPrefs } from '@/stores/settings.store';

export const MINUTES_PER_DAY = 24 * 60;

export function parseHoursMinutes(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number.parseInt(match[1] ?? '', 10);
  const minutes = Number.parseInt(match[2] ?? '', 10);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/** Local wall-clock minutes. The caller supplies the Date. */
export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/**
 * Invalid or degenerate windows are NOT quiet: a bad preference must never
 * silently swallow an important notification.
 */
export function isWithinQuietHours(minutes: number, quiet: QuietHoursPrefs): boolean {
  if (!quiet.enabled) return false;
  if (!Number.isInteger(minutes) || minutes < 0 || minutes >= MINUTES_PER_DAY) return false;
  const from = parseHoursMinutes(quiet.from);
  const to = parseHoursMinutes(quiet.to);
  if (from === null || to === null) return false;
  if (from === to) return false;
  if (from < to) return minutes >= from && minutes < to;
  // Wraps midnight: [from, 24:00) ∪ [00:00, to)
  return minutes >= from || minutes < to;
}

export function quietHoursLabelKey(): string {
  return 'common:notifications.quietHours';
}
