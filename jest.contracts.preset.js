/**
 * Same transform / resolution as jest-expo, WITHOUT its React Native setupFiles.
 *
 * Those setupFiles replace global.fetch with RN's XHR-backed polyfill, which
 * cannot perform real HTTP under Jest: the body arrives as undefined and
 * response.json() throws '"undefined" is not valid JSON'.
 *
 * Jest CONCATENATES a preset's setupFiles with the project's, so `setupFiles: []`
 * in the project cannot cancel them — the preset itself must drop them.
 */
const expo = require('jest-expo/jest-preset');

module.exports = {
  ...expo,
  setupFiles: [],
  setupFilesAfterEnv: [],
};
