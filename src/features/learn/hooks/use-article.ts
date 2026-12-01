import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { ContentRecord } from '@/repositories/contracts/content';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import { approvedVideoUrl, readArticle, saveArticle, unsaveArticle } from '../services/article-service';

export interface ArticlePayload {
  readonly article: ContentRecord;
  readonly saved: boolean;
  readonly videoUrl: string | null;
}

export interface ArticleApi {
  readonly data: ArticlePayload | null;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  readonly busy: boolean;
  readonly actionError: AppError | null;
  toggleSave(): Promise<Result<void>>;
  refetch: () => void;
}

export function useArticle(slug: string): ArticleApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const client = useQueryClient();
  const userId = auth.user?.id ?? null;
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<AppError | null>(null);

  const deps = useMemo(
    () => ({
      content: container.repositories.content,
      engagement: container.repositories.learnEngagement,
    }),
    [container],
  );

  const query = useQuery({
    queryKey: ['learn', 'article', container.mode, slug, userId],
    enabled: container.mode === 'demo' && slug.length > 0,
    staleTime: 10_000,
    queryFn: async (): Promise<Result<ArticlePayload | null>> => {
      const found = await readArticle(deps, slug);
      if (!found.ok) {
        if (found.error.meta.code === 'ARTICLE_NOT_FOUND') return { ok: true, value: null };
        return found;
      }
      const article = found.value;
      let saved = false;
      if (userId) {
        const list = await container.repositories.learnEngagement.listSaved(userId);
        saved = list.ok ? list.value.some((entry) => entry.articleSlug === slug) : false;
      }
      return { ok: true, value: { article, saved, videoUrl: approvedVideoUrl(article) } };
    },
  });

  const toggleSave = useCallback(async (): Promise<Result<void>> => {
    setBusy(true);
    setActionError(null);
    if (!userId) {
      const failure = AppError.auth({ code: 'NO_SESSION' });
      setActionError(failure);
      setBusy(false);
      return { ok: false, error: failure };
    }
    const isSaved = query.data?.ok ? query.data.value?.saved === true : false;
    const result = isSaved
      ? await unsaveArticle(deps, userId, slug)
      : await saveArticle(deps, userId, slug);
    if (result.ok) await client.invalidateQueries({ queryKey: ['learn'] });
    else setActionError(result.error);
    setBusy(false);
    return result;
  }, [userId, query.data, deps, slug, client]);

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    data: query.data?.ok ? query.data.value : null,
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    busy,
    actionError,
    toggleSave,
    refetch,
  };
}
