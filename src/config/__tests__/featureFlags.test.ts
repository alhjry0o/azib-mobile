import { DEFAULT_FEATURE_FLAGS, resolveFeatureFlags } from '../featureFlags';
import { parseEnv } from '../env';

function envFor(appMode: 'development' | 'staging' | 'production') {
  return parseEnv({ EXPO_PUBLIC_APP_MODE: appMode });
}

describe('feature flags', () => {
  it('is off by default', () => {
    expect(DEFAULT_FEATURE_FLAGS.FEATURE_STAFF_CONSOLE).toBe(false);
    expect(resolveFeatureFlags(envFor('development')).FEATURE_STAFF_CONSOLE).toBe(false);
  });

  it('can be requested outside production', () => {
    expect(
      resolveFeatureFlags(envFor('development'), { FEATURE_STAFF_CONSOLE: true })
        .FEATURE_STAFF_CONSOLE,
    ).toBe(true);
    expect(
      resolveFeatureFlags(envFor('staging'), { FEATURE_STAFF_CONSOLE: true })
        .FEATURE_STAFF_CONSOLE,
    ).toBe(true);
  });

  it('is forced off in production even when requested', () => {
    const flags = resolveFeatureFlags(envFor('production'), { FEATURE_STAFF_CONSOLE: true });
    expect(flags.FEATURE_STAFF_CONSOLE).toBe(false);
    expect(flags).toEqual(DEFAULT_FEATURE_FLAGS);
  });

  it('ignores non-true requests and returns a frozen object', () => {
    const flags = resolveFeatureFlags(envFor('development'), {
      FEATURE_STAFF_CONSOLE: 'yes' as never,
    });
    expect(flags.FEATURE_STAFF_CONSOLE).toBe(false);
    expect(Object.isFrozen(flags)).toBe(true);
  });

  it('uses APP_MODE, not ENV, to detect production', () => {
    const source = parseEnv({ EXPO_PUBLIC_APP_MODE: 'development', EXPO_PUBLIC_ENV: 'prod' });
    expect(source.ENV).toBe('prod');
    expect(
      resolveFeatureFlags(source, { FEATURE_STAFF_CONSOLE: true }).FEATURE_STAFF_CONSOLE,
    ).toBe(true);
  });
});
