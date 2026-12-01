import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { PublicSupportCase } from '@/features/home/anonymize';
import { useProviderContainer } from '@/providers';
import { selectRecordedStories } from '../services/stories-service';

export interface SuccessStoriesApi {
  readonly rows: readonly PublicSupportCase[];
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  refetch: () => void;
}

export function useSuccessStories(): SuccessStoriesApi {
  const container = useProviderContainer();

  const query = useQuery({
    queryKey: ['impact', 'stories', container.mode],
    enabled: container.mode === 'demo',
    staleTime: 15_000,
    queryFn: async (): Promise<Result<readonly PublicSupportCase[]>> => {
      const listed = await container.repositories.applications.list({ limit: 100 });
      if (!listed.ok) return listed;
      return { ok: true, value: selectRecordedStories(listed.value.items) };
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
