import { isWithinQuietHours, minutesOfDay, parseHoursMinutes } from '../quiet-hours';

const NIGHT = { enabled: true, from: '22:00', to: '07:00' } as const;
const DAYTIME = { enabled: true, from: '13:00', to: '15:00' } as const;

describe('quiet hours', () => {
  it('parses HH:MM and rejects malformed values', () => {
    expect(parseHoursMinutes('00:00')).toBe(0);
    expect(parseHoursMinutes('23:59')).toBe(23 * 60 + 59);
    expect(parseHoursMinutes('24:00')).toBeNull();
    expect(parseHoursMinutes('12:60')).toBeNull();
    expect(parseHoursMinutes('noon')).toBeNull();
    expect(parseHoursMinutes('')).toBeNull();
  });

  it('handles a window that wraps midnight', () => {
    expect(isWithinQuietHours(23 * 60, NIGHT)).toBe(true);
    expect(isWithinQuietHours(2 * 60, NIGHT)).toBe(true);
    expect(isWithinQuietHours(7 * 60, NIGHT)).toBe(false);
    expect(isWithinQuietHours(22 * 60, NIGHT)).toBe(true);
    expect(isWithinQuietHours(12 * 60, NIGHT)).toBe(false);
  });

  it('handles a same-day window with inclusive start and exclusive end', () => {
    expect(isWithinQuietHours(13 * 60, DAYTIME)).toBe(true);
    expect(isWithinQuietHours(15 * 60, DAYTIME)).toBe(false);
    expect(isWithinQuietHours(12 * 60 + 59, DAYTIME)).toBe(false);
  });

  it('is not quiet when disabled, degenerate or invalid', () => {
    expect(isWithinQuietHours(23 * 60, { ...NIGHT, enabled: false })).toBe(false);
    expect(isWithinQuietHours(10 * 60, { enabled: true, from: '08:00', to: '08:00' })).toBe(false);
    expect(isWithinQuietHours(10 * 60, { enabled: true, from: 'bad', to: '07:00' })).toBe(false);
    expect(isWithinQuietHours(-1, NIGHT)).toBe(false);
    expect(isWithinQuietHours(24 * 60, NIGHT)).toBe(false);
  });

  it('derives minutes from an injected Date', () => {
    expect(minutesOfDay(new Date(2026, 5, 1, 7, 30))).toBe(7 * 60 + 30);
  });
});
