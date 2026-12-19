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
  testTimeout: 60_000,
  maxWorkers: 1,
};
