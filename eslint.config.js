// Flat config (ESLint 9). `expo lint` uses this file directly.
const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  ...(Array.isArray(expoConfig) ? expoConfig : [expoConfig]),
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'web-build/**',
      '.expo/**',
      'coverage/**',
      'expo-env.d.ts',
      'assets/**',
      // Generated vendor tree (M2b). Checksum-protected by
      // scripts/check-contracts-vendor.cjs; its quality gate lives in
      // azib-contracts (boundary guard + typecheck + tests + coverage).
      'src/contracts-vendor/**',
      // P18b (د-10): generated database types. Guarded against drift by
      // scripts/check-db-types-drift.cjs; its quality gate is the generator.
      'src/types/database.ts',
    ],
  },
  {
    settings: {
      'import/resolver': {
        typescript: {
          project: './tsconfig.json',
        },
      },
    },
  },
  {
    rules: {
      // Keep template defaults. Add project-wide overrides in P03+.
    },
  },
];
