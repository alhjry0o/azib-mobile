/**
 * Backend contract harness. Runs against a REAL local Supabase stack.
 *
 * INHERIT the base config (preset + transform + transformIgnorePatterns +
 * moduleNameMapper + testEnvironment). That is the exact pipeline that already
 * transforms the 345 default suites. Removing the preset breaks ESM->CJS for
 * EVERY .ts file, and `setupFiles: []` cannot cancel a preset's setupFiles
 * because Jest concatenates them.
 *
 * Overriding setupFilesAfterEnv at PROJECT level replaces the base's
 * jest.setup.ts (which blanks EXPO_PUBLIC_SUPABASE_*), so the real stack env
 * survives. Only four keys are overridden.
 * @type {import('jest').Config}
 */
const base = require('./jest.config');

module.exports = {
  ...base,
  testMatch: ['<rootDir>/tests/__tests__/contracts-backend/**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/web-build/', '/.expo/'],
  setupFilesAfterEnv: ['<rootDir>/tests/contracts-backend.setup.ts'],
  testTimeout: 60_000,
  maxWorkers: 1,
};
