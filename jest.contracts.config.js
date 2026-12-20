/**
 * Backend contract harness. REAL local Supabase stack, node environment.
 *
 * IMPORTANT: do NOT spread ./jest.config here. That config uses the Expo/RN
 * preset, whose setupFiles load @react-native/jest-preset/jest/setup.js (ESM)
 * and cannot be cancelled by setupFiles: []. This harness needs NO React Native.
 * @type {import('jest').Config}
 */
module.exports = {
  rootDir: __dirname,
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/__tests__/contracts-backend/**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/web-build/', '/.expo/'],

  setupFiles: [],
  setupFilesAfterEnv: ['<rootDir>/tests/contracts-backend.setup.ts'],

  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },

  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  transformIgnorePatterns: ['node_modules/(?!(@supabase|zod)/)'],

  testTimeout: 60_000,
  maxWorkers: 1,
};
