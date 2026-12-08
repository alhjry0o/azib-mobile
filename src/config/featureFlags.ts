// Single source of truth for feature flags. Production detection reuses the
// existing env module and the exact predicate the (dev) gate uses.
//
// FEATURE_STAFF_CONSOLE: the staff route group and every entry point to it.
// Default false. FORCED false in production builds, even if locally requested.
// The flag only hides UI — it never grants a role or a permission.
import { env, type AppEnv } from './env';

export interface FeatureFlags {
  readonly FEATURE_STAFF_CONSOLE: boolean;
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = Object.freeze({
  FEATURE_STAFF_CONSOLE: false,
});

/**
 * Local developer switch. Flip to true ONLY on a development machine to reach
 * the deferred staff notice screen. It is ignored in production.
 */
const LOCAL_STAFF_CONSOLE_REQUEST = false;

export function resolveFeatureFlags(
  source: AppEnv,
  request: Partial<FeatureFlags> = {},
): FeatureFlags {
  // Production wins over any request — no staff surface in a production build.
  if (source.APP_MODE === 'production') return DEFAULT_FEATURE_FLAGS;
  return Object.freeze({
    FEATURE_STAFF_CONSOLE: request.FEATURE_STAFF_CONSOLE === true,
  });
}

export const featureFlags: FeatureFlags = resolveFeatureFlags(env, {
  FEATURE_STAFF_CONSOLE: LOCAL_STAFF_CONSOLE_REQUEST,
});
