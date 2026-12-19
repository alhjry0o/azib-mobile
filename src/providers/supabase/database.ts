// Marker provider (no capabilities) — same shape as the mock and the stub.
import type { SupabaseClient } from '@/adapters/supabase/client';
import type { DatabaseProvider } from '../contracts/database';
import type { HealthCheckResult } from '../types';

export function createSupabaseDatabaseProvider(client: SupabaseClient): DatabaseProvider {
  return Object.freeze({
    name: 'database' as const,
    mode: 'backend' as const,
    capabilities: [] as const,
    async healthCheck(): Promise<HealthCheckResult> {
      const { error } = await client.from('public_programs').select('id').limit(1);
      return { status: error ? 'unavailable' : 'ok', checkedAt: Date.now() };
    },
  });
}
