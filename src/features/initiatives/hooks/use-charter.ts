import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { StatValue } from '@/features/home/stats-privacy';
import { resolveMinCount } from '@/features/impact/state/aggregation';
import type { InitiativeCommitment } from '@/repositories/contracts/initiative';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import {
  commitToCharter,
  setNameDisplayConsent,
  withdrawCommitment,
} from '../services/charter-service';
import { CHARTER_CLAUSES, MARRIAGE_FACILITATION_KEY } from '../state/charter';
import {
  countActiveCommitments,
  isCommitmentActive,
  selectNameDisplayCandidates,
} from '../state/commitment';

export interface CharterPayload {
  readonly total: StatValue;
  /** Display names ONLY for active, separately-granted consents. */
  readonly names: readonly string[];
  readonly mine: { readonly id: string; readonly nameDisplayConsent: boolean } | null;
}

export interface CharterApi {
  readonly data: CharterPayload | null;
  readonly acknowledged: readonly string[];
  readonly isLoading: boolean;
  readonly error: AppError | null;
  readonly notConnected: boolean;
  readonly busy: boolean;
  readonly actionError: AppError | null;
  toggleClause(clause: string): void;
  commit(): Promise<Result<InitiativeCommitment>>;
  withdraw(): Promise<Result<InitiativeCommitment>>;
  setNameConsent(consent: boolean): Promise<Result<InitiativeCommitment>>;
  refetch: () => void;
}

export function useCharter(): CharterApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const client = useQueryClient();
  const userId = auth.user?.id ?? null;
  const [acknowledged, setAcknowledged] = useState<readonly string[]>([]);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<AppError | null>(null);

  const deps = useMemo(
    () => ({
      initiatives: container.repositories.initiatives,
      audit: container.repositories.audit,
    }),
    [container],
  );

  const query = useQuery({
    queryKey: ['initiatives', 'charter', container.mode, userId],
    enabled: container.mode === 'demo',
    staleTime: 5_000,
    queryFn: async (): Promise<Result<CharterPayload>> => {
      const settings = await container.repositories.settings.get('system_settings');
      const threshold = resolveMinCount(settings.ok ? settings.value?.value : null);
      const listed = await container.repositories.initiatives.listByInitiative(
        MARRIAGE_FACILITATION_KEY,
      );
      if (!listed.ok) return listed;
      const now = new Date();
      const rows = listed.value;

      const mineRow = userId
        ? (rows.find((row) => row.userId === userId && isCommitmentActive(row, now)) ?? null)
        : null;

      // Minimisation: only ids with an ACTIVE separate consent are resolved.
      const consentedIds = selectNameDisplayCandidates(rows, now);
      const names: string[] = [];
      for (const id of consentedIds) {
        const profile = await container.repositories.profiles.getByUserId(id);
        if (!profile.ok) return profile;
        const displayName = profile.value?.displayName ?? null;
        if (displayName) names.push(displayName);
      }

      return {
        ok: true,
        value: {
          total: countActiveCommitments(rows, threshold, now),
          names,
          mine: mineRow
            ? { id: mineRow.id, nameDisplayConsent: mineRow.nameDisplayConsent }
            : null,
        },
      };
    },
  });

  const toggleClause = useCallback((clause: string) => {
    setAcknowledged((prev) =>
      prev.includes(clause) ? prev.filter((c) => c !== clause) : [...prev, clause],
    );
  }, []);

  const run = useCallback(
    async (fn: () => Promise<Result<InitiativeCommitment>>): Promise<Result<InitiativeCommitment>> => {
      setBusy(true);
      setActionError(null);
      const result = await fn();
      if (result.ok) await client.invalidateQueries({ queryKey: ['initiatives'] });
      else setActionError(result.error);
      setBusy(false);
      return result;
    },
    [client],
  );

  const commit = useCallback(
    () =>
      run(() =>
        commitToCharter(deps, userId ?? '', MARRIAGE_FACILITATION_KEY, acknowledged),
      ),
    [run, deps, userId, acknowledged],
  );

  const mineId = query.data?.ok ? (query.data.value.mine?.id ?? null) : null;

  const withdraw = useCallback(
    () =>
      run(async () => {
        if (!mineId) return { ok: false, error: AppError.notFound({ code: 'COMMITMENT_NOT_FOUND' }) };
        return withdrawCommitment(deps, mineId, userId ?? '', new Date());
      }),
    [run, deps, mineId, userId],
  );

  const setNameConsent = useCallback(
    (consent: boolean) =>
      run(async () => {
        if (!mineId) return { ok: false, error: AppError.notFound({ code: 'COMMITMENT_NOT_FOUND' }) };
        return setNameDisplayConsent(deps, mineId, userId ?? '', consent, new Date());
      }),
    [run, deps, mineId, userId],
  );

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  const allAcknowledged = CHARTER_CLAUSES.every((clause) => acknowledged.includes(clause));

  return {
    data: query.data?.ok ? query.data.value : null,
    acknowledged: allAcknowledged ? acknowledged : acknowledged,
    isLoading: query.isLoading,
    error: query.data && !query.data.ok ? query.data.error : null,
    notConnected: container.mode !== 'demo',
    busy,
    actionError,
    toggleClause,
    commit,
    withdraw,
    setNameConsent,
    refetch,
  };
}
