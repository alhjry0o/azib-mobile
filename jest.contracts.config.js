/**
 * Backend contract harness. Runs against a REAL local Supabase stack, with no
 * behavioural mock. Kept separate so `npm test` (345 suites) never needs a stack.
 *
 * P18b.3 (ب) fix: the inherited Expo/React Native preset adds setupFiles that
 * load @react-native/jest-preset/jest/setup.js (ESM) into a node environment.
 * This harness needs NO React Native setup, so setupFiles is explicitly empty.
 * @type {import('jest').Config}
 */
const base = require('./jest.config');

module.exports = {
  ...base,
  testMatch: ['<rootDir>/tests/__tests__/contracts-backend/**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/web-build/', '/.expo/'],

  // Critical: do NOT inherit the React Native preset setupFiles.
  setupFiles: [],
  setupFilesAfterEnv: ['<rootDir>/tests/contracts-backend.setup.ts'],

  testEnvironment: 'node',
  transformIgnorePatterns: ['node_modules/(?!(@supabase)/)'],
  testTimeout: 60_000,
  maxWorkers: 1,
};
