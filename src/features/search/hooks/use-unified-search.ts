import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import { useProviderContainer } from '@/providers';
import { useSettingsStore } from '@/stores';
import { DEFAULT_SEARCH_FILTERS, type SearchFilters } from '../state/filters';
import type { RankedHit } from '../state/ranking';
import { searchAll, suggestFrom } from '../services/unified-search-service';

export const SEARCH_DEBOUNCE_MS = 250;

export interface UnifiedSearchApi {
  readonly text: string;
  readonly hits: readonly RankedHit[];
  readonly suggestions: readonly string[];
  readonly history: readonly string[];
  readonly filters: SearchFilters;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  setText(value: string): void;
  setFilters(next: SearchFilters): void;
  clearFilters(): void;
  commit(term: string): void;
  clearHistory(): void;
  refetch(): void;
}

export function useUnifiedSearch(): UnifiedSearchApi {
  const container = useProviderContainer();
  const { t } = useTranslation();
  const history = useSettingsStore((s) => s.searchHistory);
  const pushSearchHistory = useSettingsStore((s) => s.pushSearchHistory);
  const clearSearchHistory = useSettingsStore((s) => s.clearSearchHistory);

  const [text, setText] = useState('');
  const [debounced, setDebounced] = useState('');
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_SEARCH_FILTERS);

  // Debounce: one timer, always cleaned up.
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(text), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const deps = useMemo(
    () => ({ repositories: container.repositories, provider: container.search }),
    [container],
  );

  const query = useQuery({
    queryKey: ['search', 'unified', container.mode, debounced, filters],
    enabled: container.mode === 'demo' && debounced.trim().length > 0,
    staleTime: 15_000,
    queryFn: async (): Promise<Result<readonly RankedHit[]>> =>
      searchAll(deps, debounced, filters, t),
  });

  // Stale-request guard: only the newest request id may publish results.
  const requestRef = useRef(0);
  const [activeId, setActiveId] = useState(0);
  useEffect(() => {
    requestRef.current += 1;
    setActiveId(requestRef.current);
  }, [debounced, filters]);

  const isCurrent = query.dataUpdatedAt === 0 || activeId === requestRef.current;
  const hits = useMemo(() => {
    if (!isCurrent) return [];
    return query.data?.ok ? query.data.value : [];
  }, [isCurrent, query.data]);

  const suggestions = useMemo(() => suggestFrom(hits), [hits]);

  const commit = useCallback(
    (term: string) => {
      const trimmed = term.trim();
      if (trimmed.length === 0) return;
      pushSearchHistory(trimmed);
      setText(trimmed);
    },
    [pushSearchHistory],
  );

  const clearFilters = useCallback(() => setFilters(DEFAULT_SEARCH_FILTERS), []);
  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    text,
    hits,
    suggestions,
    history,
    filters,
    isLoading: query.isFetching && debounced.trim().length > 0,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    setText,
    setFilters,
    clearFilters,
    commit,
    clearHistory: clearSearchHistory,
    refetch,
  };
}
