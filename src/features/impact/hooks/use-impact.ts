import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import { isVerified } from '@/features/partners/state/verification';
import { useProviderContainer } from '@/providers';
import {
  computePlatformImpact,
  type PlatformImpactReport,
} from '../services/platform-impact-service';
import { resolveMinCount } from '../state/aggregation';
import type { ImpactBucket } from '../state/demo-separation';
import { resolvePeriod } from '../state/period';

export interface ImpactApi {
  readonly report: PlatformImpactReport | null;
  readonly bucket: ImpactBucket;
  readonly fromIso: string | null;
  readonly toIso: string | null;
  readonly periodError: string | null;
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  setBucket(next: ImpactBucket): void;
  setFrom(iso: string | null): void;
  setTo(iso: string | null): void;
  clearPeriod(): void;
  refetch: () => void;
}

export function useImpact(): ImpactApi {
  const container = useProviderContainer();
  const mode = container.mode;
  const [chosenBucket, setChosenBucket] = useState<ImpactBucket>('demo');
  const [fromIso, setFrom] = useState<string | null>(null);
  const [toIso, setTo] = useState<string | null>(null);

  // Backend mode NEVER shows the demo bucket, whatever the user picked.
  const bucket: ImpactBucket = mode === 'backend' ? 'real' : chosenBucket;

  const period = useMemo(() => resolvePeriod(fromIso, toIso), [fromIso, toIso]);
  const periodError = period.ok ? null : 'learn:impact.screen.periodInvalid';
  const activePeriod = period.ok ? period.value : null;

  const query = useQuery({
    queryKey: ['impact', 'report', mode, bucket, fromIso, toIso],
    enabled: period.ok,
    staleTime: 10_000,
    queryFn: async (): Promise<Result<PlatformImpactReport>> => {
      const repos = container.repositories;
      const settings = await repos.settings.get('system_settings');
      const threshold = resolveMinCount(settings.ok ? settings.value?.value : null);

      const applications = await repos.applications.list({ limit: 200 });
      if (!applications.ok) return applications;
      const weddings = await repos.weddings.list({ limit: 200 });
      if (!weddings.ok) return weddings;
      const partners = await repos.partners.list({ limit: 200 });
      if (!partners.ok) return partners;
      const offers = await repos.offers.list({ limit: 200 });
      if (!offers.ok) return offers;
      const volunteers = await repos.volunteers.list({ limit: 200 });
      if (!volunteers.ok) return volunteers;
      const jobs = await repos.jobs.list({ limit: 200 });
      if (!jobs.ok) return jobs;
      const soukItems = await repos.souk.list({ limit: 200 });
      if (!soukItems.ok) return soukItems;
      const donations = await repos.donations.list({ limit: 200 });
      if (!donations.ok) return donations;
      const disbursements = await repos.disbursements.list({ limit: 200 });
      if (!disbursements.ok) return disbursements;

      const now = new Date();
      const verifiedPartnerIds: string[] = [];
      for (const partner of partners.value.items) {
        const latest = await repos.partnerVerifications.getLatest(partner.id);
        if (latest.ok && isVerified(latest.value, now)) verifiedPartnerIds.push(partner.id);
      }

      return {
        ok: true,
        value: computePlatformImpact({
          mode,
          bucket,
          applications: applications.value.items,
          weddings: weddings.value.items,
          offers: offers.value.items,
          volunteers: volunteers.value.items,
          jobs: jobs.value.items,
          soukItems: soukItems.value.items,
          donations: donations.value.items,
          disbursements: disbursements.value.items,
          verifiedPartnerIds,
          period: activePeriod,
          evaluatedAt: now.toISOString(),
          threshold,
        }),
      };
    },
  });

  const clearPeriod = useCallback(() => {
    setFrom(null);
    setTo(null);
  }, []);

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    report: query.data?.ok ? query.data.value : null,
    bucket,
    fromIso,
    toIso,
    periodError,
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: mode !== 'demo',
    setBucket: setChosenBucket,
    setFrom,
    setTo,
    clearPeriod,
    refetch,
  };
}
