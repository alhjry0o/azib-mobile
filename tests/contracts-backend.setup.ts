// Backend contract harness setup. DELIBERATELY MINIMAL.
//
// The shared jest.setup.ts blanks EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY and mocks
// native packages. This project needs the REAL local stack env and no React
// Native at all, so it must NOT inherit that file.
//
// Nothing here mocks behaviour, and nothing here relaxes a gate.
jest.setTimeout(60_000);

export {};
