/**
 * Backend contract harness. REAL local Supabase stack, plain Node globals.
 * Transform/resolution come from the Expo preset (identical to the 345 suites);
 * only the React Native setupFiles are removed, via jest.contracts.preset.js.
 * @type {import('jest').Config}
 */
const base = require('./jest.config');

module.exports = {
  ...base,
  preset: require.resolve('./jest.contracts.preset.js'),
  testEnvironment: 'node',
  testEnvironmentOptions: { customExportConditions: ['node', 'node-addons'] },
  testMatch: ['<rootDir>/tests/__tests__/contracts-backend/**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/web-build/', '/.expo/'],
  setupFiles: [],
  setupFilesAfterEnv: ['<rootDir>/tests/contracts-backend.setup.ts'],
  testTimeout: 60_000,
  maxWorkers: 1,
};
