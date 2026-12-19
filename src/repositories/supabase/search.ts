// Reads the four PUBLIC projections (anon-granted, de-identified, real only),
// then delegates normalised filtering to the injected SearchProvider so no
// ranking/filter logic is duplicated (ADR-0115).
// DECLARED OPEN ITEM: a backend SearchProvider (Postgres FTS) is not built in
// P18b.1, so with the NotConnected provider this honestly returns NotConnected.
import type { Result } from '@/core/result';
import type { SearchProvider } from '@/providers/contracts/search';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { mapDbError } from '@/adapters/supabase/errors';
import { text, textOrNull, type Row } from '@/adapters/supabase/rows';
import type { SearchRepository } from '../contracts/search';
import type { ListQuery } from '../types';

interface Candidate {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string | null;
}

async function candidates(client: SupabaseClient): Promise<Result<readonly Candidate[]>> {
  const [offers, programs, articles, weddings] = await Promise.all([
    client.from('public_offers').select('id,title,title_key,category').limit(100),
    client.from('public_programs').select('id,name_key,description_key').limit(100),
    client.from('public_articles').select('id,title_key,summary_key,category').limit(100),
    client.from('public_weddings').select('id,title,title_key,governorate_id').limit(100),
  ]);
  const first = offers.error ?? programs.error ?? articles.error ?? weddings.error;
  if (first) return { ok: false, error: mapDbError(first) };
  const out: Candidate[] = [];
  for (const row of offers.data ?? []) {
    const r = row as Row;
    out.push({ id: text(r.id), title: textOrNull(r.title) ?? text(r.title_key), subtitle: textOrNull(r.category) });
  }
  for (const row of programs.data ?? []) {
    const r = row as Row;
    out.push({ id: text(r.id), title: text(r.name_key), subtitle: textOrNull(r.description_key) });
  }
  for (const row of articles.data ?? []) {
    const r = row as Row;
    out.push({ id: text(r.id), title: text(r.title_key), subtitle: textOrNull(r.summary_key) });
  }
  for (const row of weddings.data ?? []) {
    const r = row as Row;
    out.push({ id: text(r.id), title: textOrNull(r.title) ?? text(r.title_key), subtitle: textOrNull(r.governorate_id) });
  }
  return { ok: true, value: out };
}

export function createSupabaseSearchRepository(
  client: SupabaseClient,
  searchProvider: SearchProvider,
): SearchRepository {
  return Object.freeze({
    async search<T = Record<string, unknown>>(
      query: string,
      options?: ListQuery,
    ): Promise<Result<readonly T[]>> {
      const found = await candidates(client);
      if (!found.ok) return found;
      const filtered = await searchProvider.queryDocuments(found.value, {
        text: query,
        limit: options?.limit ?? 20,
      });
      if (!filtered.ok) return filtered;
      return { ok: true, value: filtered.value.map((hit) => hit.item as unknown as T) };
    },
  });
}
