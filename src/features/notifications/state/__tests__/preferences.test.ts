import type { NotificationPrefs } from '@/stores/settings.store';
import { NOTIFICATION_CATEGORIES, categoryEnabled, resolveChannels } from '../preferences';
import type { PreferenceInput } from '../preferences';

const MASTER: NotificationPrefs = {
  enabled: true,
  assistance: true,
  weddings: true,
  marketplace: false,
};
const QUIET = { enabled: true, from: '22:00', to: '07:00' } as const;

function input(patch: Partial<PreferenceInput> = {}): PreferenceInput {
  return {
    master: MASTER,
    channels: {},
    extra: {},
    quiet: QUIET,
    category: 'assistance',
    priority: 'normal',
    minutes: 12 * 60,
    ...patch,
  };
}

describe('preference resolution', () => {
  it('exposes seven categories', () => {
    expect(NOTIFICATION_CATEGORIES.length).toBe(7);
  });

  it('honours the master switch and the legacy category flags', () => {
    expect(categoryEnabled(input())).toBe(true);
    expect(categoryEnabled(input({ master: { ...MASTER, enabled: false } }))).toBe(false);
    expect(categoryEnabled(input({ category: 'marketplace' }))).toBe(false);
    expect(
      categoryEnabled(input({ category: 'marketplace', master: { ...MASTER, marketplace: true } })),
    ).toBe(true);
  });

  it('defaults new categories and lets the extra map override them', () => {
    expect(categoryEnabled(input({ category: 'jobs' }))).toBe(true);
    expect(categoryEnabled(input({ category: 'learn' }))).toBe(false);
    expect(categoryEnabled(input({ category: 'learn', extra: { learn: true } }))).toBe(true);
    expect(categoryEnabled(input({ category: 'system', extra: { system: false } }))).toBe(false);
  });

  it('push is opt-in and in-app defaults on', () => {
    expect(resolveChannels(input())).toEqual({ inApp: true, push: false });
    expect(
      resolveChannels(input({ channels: { assistance: { inApp: true, push: true } } })),
    ).toEqual({ inApp: true, push: true });
    expect(
      resolveChannels(input({ channels: { assistance: { inApp: false, push: true } } })),
    ).toEqual({ inApp: false, push: true });
  });

  it('quiet hours block push but never in-app, and urgent bypasses', () => {
    const channels = { assistance: { inApp: true, push: true } } as const;
    expect(resolveChannels(input({ channels, minutes: 23 * 60 }))).toEqual({
      inApp: true,
      push: false,
    });
    expect(
      resolveChannels(input({ channels, minutes: 23 * 60, priority: 'urgent' })),
    ).toEqual({ inApp: true, push: true });
  });

  it('a disabled category silences both channels', () => {
    expect(
      resolveChannels(
        input({ category: 'marketplace', channels: { marketplace: { inApp: true, push: true } } }),
      ),
    ).toEqual({ inApp: false, push: false });
  });
});
