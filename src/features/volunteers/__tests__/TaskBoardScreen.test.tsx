import { useEffect } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  makeDemoSession,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { sessionQueryKey } from '@/features/shell/use-session';
import { useProviderContainer, type ProviderContainer } from '@/providers';
import { useAuthStore } from '@/stores';
import { registerVolunteer } from '../services/registration-service';
import { assignTask } from '../services/task-service';
import { emptyAvailability, toggleCell } from '../state/availability';
import { TaskBoardScreen } from '../screens/TaskBoardScreen';

const mockPush = jest.fn();
let container: ProviderContainer | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn(), navigate: jest.fn() }),
}));

jest.mock('@/components/ui/form/Select', () => ({
  Select: () => null,
}));

function Probe() {
  const providerContainer = useProviderContainer();
  useEffect(() => {
    container = providerContainer;
  }, [providerContainer]);
  return null;
}

function clientWithSession() {
  const client = createTestQueryClient();
  client.setQueryData(sessionQueryKey('demo'), { ok: true, value: makeDemoSession() });
  return client;
}

describe('TaskBoardScreen', () => {
  beforeEach(async () => {
    mockPush.mockClear();
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
    });
  });

  it('shows an honest empty state with a registration action', async () => {
    await render(
      <ShellProviders client={clientWithSession()}>
        <Probe />
        <TaskBoardScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('volunteers-empty')).toBeTruthy();
    });
    expect(screen.getByTestId('volunteers-privacy-note')).toBeTruthy();
  });

  it('renders both sources with real labels and accepts a volunteer task', async () => {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <TaskBoardScreen />
      </ShellProviders>,
    );
    let volunteerTaskId = '';
    let ambassadorTaskId = '';
    await act(async () => {
      const repos = container!.repositories;
      const deps = {
        volunteers: repos.volunteers,
        tasks: repos.volunteerTasks,
        audit: repos.audit,
      };
      await registerVolunteer(deps, {
        userId: 'demo-user-test',
        skillKey: 'marketplace:volunteers.skills.logistics',
        governorateIds: ['sanaa'],
        skills: [],
        helpTypes: ['donation_delivery'],
        availability: toggleCell(emptyAvailability(), 0),
        note: null,
      });
      const task = await assignTask(
        deps,
        'admin',
        'admin-1',
        'demo-user-test',
        'donation_delivery',
        'sanaa',
        'marketplace:volunteers.tasks.delivery',
      );
      if (task.ok) volunteerTaskId = task.value.id;
      const ambassadorTask = await repos.ambassadors.createTask({
        ambassadorId: 'demo-user-test',
        kind: 'nominate_partner',
        governorateId: 'aden',
        titleKey: 'marketplace:ambassador.taskNominate',
      });
      if (ambassadorTask.ok) ambassadorTaskId = ambassadorTask.value.id;
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['volunteers'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <TaskBoardScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId(`task-card-${volunteerTaskId}`)).toBeTruthy();
    });
    expect(screen.getByTestId(`task-card-${ambassadorTaskId}`)).toBeTruthy();
    // No raw i18n keys leak into the unified board.
    expect(screen.queryByText('marketplace:volunteers.kinds.donation_delivery')).toBeNull();
    expect(screen.queryByText('marketplace:ambassador.kinds.nominate_partner')).toBeNull();
    expect(screen.queryByTestId(`task-accept-${ambassadorTaskId}`)).toBeNull();

    await fireEvent.press(screen.getByTestId(`task-accept-${volunteerTaskId}`));
    await waitFor(() => {
      expect(screen.queryByTestId(`task-accept-${volunteerTaskId}`)).toBeNull();
    });
    const found = await container!.repositories.volunteerTasks.getById(volunteerTaskId);
    if (found.ok && found.value) expect(found.value.status).toBe('accepted');
  });

  it('filters by source without merging the two domains', async () => {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <TaskBoardScreen />
      </ShellProviders>,
    );
    let ambassadorTaskId = '';
    await act(async () => {
      const repos = container!.repositories;
      const created = await repos.ambassadors.createTask({
        ambassadorId: 'demo-user-test',
        kind: 'activity_photos',
        governorateId: 'aden',
        titleKey: 'marketplace:ambassador.taskNominate',
      });
      if (created.ok) ambassadorTaskId = created.value.id;
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['volunteers'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <TaskBoardScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId(`task-card-${ambassadorTaskId}`)).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('volunteers-source-volunteer'));
    await waitFor(() => {
      expect(screen.getByTestId('volunteers-empty')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('volunteers-clear-filters'));
    await waitFor(() => {
      expect(screen.getByTestId(`task-card-${ambassadorTaskId}`)).toBeTruthy();
    });
  });
});
