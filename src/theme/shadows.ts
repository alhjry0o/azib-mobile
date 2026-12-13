// M2b.2: shadow/glow DATA is vendored from azib-contracts. The package carries
// no React Native types, so this module adds ONLY the RN type via `satisfies`
// (owner decision د-4): values stay identical and the inferred literal type is
// preserved for consumers.
import type { ViewStyle } from 'react-native';
import { glows as vendoredGlows, shadows as vendoredShadows } from '@/contracts-vendor/tokens/shadows';

export const shadows = vendoredShadows satisfies Record<string, ViewStyle>;
export const glows = vendoredGlows satisfies Record<string, ViewStyle>;

export type Shadows = typeof shadows;
export type Glows = typeof glows;
