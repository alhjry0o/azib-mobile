import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { ContentRecord } from '@/repositories/contracts/content';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import { isLearnCategory } from '../state/categories';

export interface ArticleSummary {
  readonly id: string;
  readonly slug: string;
  readonly titleKey: string;
  readonly summaryKey: string | null;
  readonly category: string;
  readonly readingMinutes: number;
  readonly hasVideo: boolean;
  readonly dataOrigin: ContentRecord['dataOrigin'];
}

function toSummary(record: ContentRecord): ArticleSummary {
  return Object.freeze({
    id: record.id,
    slug: record.slug,
    titleKey: record.titleKey,
    summaryKey: record.summaryKey ?? null,
    category: isLearnCategory(record.category ?? '') ? (record.category ?? 'tips') : 'tips',
    readingMinutes: record.readingMinutes ?? 0,
    hasVideo: (record.videoUrl ?? '').trim().length > 0,
    dataOrigin: record.dataOrigin,
  });
}

export interface ArticlesApi {
  readonly rows: readonly ArticleSummary[];
  readonly text: string;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  setText: (value: string) => void;
  clearText: () => void;
  refetch: () => void;
}

/** `categoryKey` null means "all categories". Content is read-only. */
export function useArticles(categoryKey: string | null): ArticlesApi {
  const container = useProviderContainer();
  const [text, setText] = useState('');

  const query = useQuery({
    queryKey: ['learn', 'articles', container.mode],
    enabled: container.mode === 'demo',
    staleTime: 30_000,
    queryFn: async (): Promise<Result<readonly ArticleSummary[]>> => {
      const listed = await container.repositories.content.list({ limit: 100 });
      if (!listed.ok) return listed;
      return { ok: true, value: listed.value.items.map(toSummary) };
    },
  });

  const rows = useMemo(() => {
    const all = query.data?.ok ? query.data.value : [];
    const needle = text.trim().toLowerCase();
    return all.filter((row) => {
      if (categoryKey !== null && row.category !== categoryKey) return false;
      if (needle.length === 0) return true;
      return `${row.titleKey} ${row.summaryKey ?? ''}`.toLowerCase().includes(needle);
    });
  }, [query.data, categoryKey, text]);

  const clearText = useCallback(() => setText(''), []);
  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    rows,
    text,
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    setText,
    clearText,
    refetch,
  };
}

export interface SavedArticlesApi {
  readonly rows: readonly ArticleSummary[];
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  refetch: () => void;
}

export function useSavedArticles(): SavedArticlesApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const userId = auth.user?.id ?? null;

  const query = useQuery({
    queryKey: ['learn', 'saved', container.mode, userId],
    enabled: container.mode === 'demo' && userId !== null,
    staleTime: 5_000,
    queryFn: async (): Promise<Result<readonly ArticleSummary[]>> => {
      if (!userId) return { ok: true, value: [] };
      const saved = await container.repositories.learnEngagement.listSaved(userId);
      if (!saved.ok) return saved;
      const rows: ArticleSummary[] = [];
      for (const entry of saved.value) {
        const found = await container.repositories.content.getBySlug(entry.articleSlug);
        if (!found.ok) return found;
        if (found.value) rows.push(toSummary(found.value));
      }
      return { ok: true, value: rows };
    },
  });

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    rows: query.data?.ok ? query.data.value : [],
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    refetch,
  };
}
