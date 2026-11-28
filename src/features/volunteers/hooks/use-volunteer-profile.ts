import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { Volunteer, VolunteerHelpType } from '@/repositories/contracts/volunteer';
import { useProviderContainer } from '@/providers';
import { useAuth } from '@/features/auth';
import { VolunteerRegistrationSchema } from '../schemas';
import { emptyAvailability, toggleCell, countAvailable } from '../state/availability';
import { skillLabelKey } from '../state/skill-label';
import { registerVolunteer } from '../services/registration-service';

export interface VolunteerProfileForm {
  readonly skillKey: string;
  readonly governorateIds: readonly string[];
  readonly skills: readonly string[];
  readonly helpTypes: readonly VolunteerHelpType[];
  readonly availability: readonly boolean[];
  readonly note: string | null;
}

export const EMPTY_VOLUNTEER_FORM: VolunteerProfileForm = Object.freeze({
  skillKey: 'marketplace:volunteers.skills.logistics',
  governorateIds: [],
  skills: [],
  helpTypes: [],
  availability: emptyAvailability(),
  note: null,
});

export interface VolunteerProfileView {
  readonly id: string;
  readonly skillLabel: string;
  readonly governorateIds: readonly string[];
  readonly helpTypes: readonly VolunteerHelpType[];
  readonly availableCells: number;
  readonly status: Volunteer['status'];
}

export interface VolunteerProfileApi {
  readonly form: VolunteerProfileForm;
  readonly profile: VolunteerProfileView | null;
  readonly isLoading: boolean;
  readonly busy: boolean;
  readonly error: AppError | null;
  readonly fieldErrors: Readonly<Record<string, string>>;
  patch: (patch: Partial<VolunteerProfileForm>) => void;
  toggleRegion: (governorateId: string) => void;
  toggleHelpType: (helpType: VolunteerHelpType) => void;
  toggleAvailability: (index: number) => void;
  submit: () => Promise<Result<Volunteer>>;
  refetch: () => void;
}

export function useVolunteerProfile(): VolunteerProfileApi {
  const container = useProviderContainer();
  const auth = useAuth();
  const client = useQueryClient();
  const userId = auth.user?.id ?? null;
  const [form, setForm] = useState<VolunteerProfileForm>(EMPTY_VOLUNTEER_FORM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Readonly<Record<string, string>>>({});

  const deps = useMemo(
    () => ({
      volunteers: container.repositories.volunteers,
      audit: container.repositories.audit,
    }),
    [container],
  );

  const query = useQuery({
    queryKey: ['volunteers', 'profile', container.mode, userId],
    enabled: container.mode === 'demo' && userId !== null,
    staleTime: 5_000,
    queryFn: async (): Promise<Result<VolunteerProfileView | null>> => {
      if (!userId) return { ok: true, value: null };
      const listed = await container.repositories.volunteers.list({ limit: 200 });
      if (!listed.ok) return listed;
      const mine = listed.value.items.find((v) => v.userId === userId) ?? null;
      if (!mine) return { ok: true, value: null };
      return {
        ok: true,
        value: {
          id: mine.id,
          skillLabel: skillLabelKey(mine.skillKey),
          governorateIds: mine.governorateIds ?? [],
          helpTypes: mine.helpTypes ?? [],
          availableCells: countAvailable(mine.availability ?? []),
          status: mine.status,
        },
      };
    },
  });

  const patch = useCallback((next: Partial<VolunteerProfileForm>) => {
    setForm((prev) => ({ ...prev, ...next }));
  }, []);

  const toggleRegion = useCallback((governorateId: string) => {
    setForm((prev) => ({
      ...prev,
      governorateIds: prev.governorateIds.includes(governorateId)
        ? prev.governorateIds.filter((id) => id !== governorateId)
        : [...prev.governorateIds, governorateId],
    }));
  }, []);

  const toggleHelpType = useCallback((helpType: VolunteerHelpType) => {
    setForm((prev) => ({
      ...prev,
      helpTypes: prev.helpTypes.includes(helpType)
        ? prev.helpTypes.filter((t) => t !== helpType)
        : [...prev.helpTypes, helpType],
    }));
  }, []);

  const toggleAvailability = useCallback((index: number) => {
    setForm((prev) => ({ ...prev, availability: toggleCell(prev.availability, index) }));
  }, []);

  const submit = useCallback(async (): Promise<Result<Volunteer>> => {
    setBusy(true);
    setError(null);
    const parsed = VolunteerRegistrationSchema.safeParse(form);
    if (!parsed.success) {
      const out: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (out[key] === undefined) out[key] = issue.message;
      }
      setFieldErrors(out);
      const failure = AppError.validation({ code: 'INVALID_VOLUNTEER' });
      setError(failure);
      setBusy(false);
      return { ok: false, error: failure };
    }
    setFieldErrors({});
    if (!userId) {
      const failure = AppError.auth({ code: 'NO_SESSION' });
      setError(failure);
      setBusy(false);
      return { ok: false, error: failure };
    }
    const result = await registerVolunteer(deps, { ...parsed.data, userId });
    if (result.ok) {
      await client.invalidateQueries({ queryKey: ['volunteers'] });
    } else {
      setError(result.error);
    }
    setBusy(false);
    return result;
  }, [form, userId, deps, client]);

  const refetch = useCallback(() => {
    void query.refetch();
  }, [query]);

  return {
    form,
    profile: query.data?.ok ? query.data.value : null,
    isLoading: query.isLoading,
    busy,
    error,
    fieldErrors,
    patch,
    toggleRegion,
    toggleHelpType,
    toggleAvailability,
    submit,
    refetch,
  };
}
