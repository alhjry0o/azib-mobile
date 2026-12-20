/**
 * Backend contract harness. Runs against a REAL local Supabase stack, with no
 * behavioural mock. Kept separate so `npm test` (345 suites) never needs a stack.
 * @type {import('jest').Config}
 */
const base = require('./jest.config');

module.exports = {
  ...base,
  testMatch: ['<rootDir>/tests/__tests__/contracts-backend/**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/web-build/', '/.expo/'],
  // P18b.3 (ب): the shared jest.setup.ts BLANKS EXPO_PUBLIC_SUPABASE_* and mocks
  // native packages. This project needs the real stack env and NO React Native,
  // so it uses its own minimal setup and a plain node environment.
  setupFilesAfterEnv: ['<rootDir>/tests/contracts-backend.setup.ts'],
  testEnvironment: 'node',
  // Only @supabase is transformed inside node_modules; everything else is CJS.
  transformIgnorePatterns: ['node_modules/(?!(@supabase)/)'],
  testTimeout: 60_000,
  maxWorkers: 1,
};
