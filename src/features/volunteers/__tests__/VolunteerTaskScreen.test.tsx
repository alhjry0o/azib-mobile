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
import { acceptTask, assignTask, reviewTask } from '../services/task-service';
import { VolunteerTaskScreen } from '../screens/VolunteerTaskScreen';

let mockTaskId = '';
let container: ProviderContainer | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), navigate: jest.fn() }),
  useLocalSearchParams: () => ({ taskId: mockTaskId }),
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

function deps() {
  const repos = container!.repositories;
  return { volunteers: repos.volunteers, tasks: repos.volunteerTasks, audit: repos.audit };
}

describe('VolunteerTaskScreen', () => {
  beforeEach(async () => {
    mockTaskId = '';
    container = null;
    await resetShellStores();
    await act(() => {
      useAuthStore.setState({ guestActive: false, hydrated: true, challenge: null });
    });
  });

  async function setup(assignee: string, accepted: boolean) {
    const client = clientWithSession();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <VolunteerTaskScreen />
      </ShellProviders>,
    );
    await act(async () => {
      const created = await assignTask(
        deps(),
        'admin',
        'admin-1',
        assignee,
        'donation_delivery',
        'sanaa',
        'marketplace:volunteers.tasks.delivery',
      );
      if (!created.ok) throw new Error('setup failed');
      mockTaskId = created.value.id;
      if (accepted) await acceptTask(deps(), mockTaskId, assignee, new Date());
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['volunteers'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <VolunteerTaskScreen />
      </ShellProviders>,
    );
    return { client, view };
  }

  it('refuses a viewer who is not the assignee', async () => {
    await setup('someone-else', false);
    await waitFor(() => {
      expect(screen.getByTestId('volunteer-task-forbidden')).toBeTruthy();
    });
    expect(screen.queryByTestId('volunteer-task-card')).toBeNull();
  });

  it('requires acceptance before completion', async () => {
    await setup('demo-user-test', false);
    await waitFor(() => {
      expect(screen.getByTestId('volunteer-task-needs-accept')).toBeTruthy();
    });
    expect(screen.queryByTestId('volunteer-task-report-form')).toBeNull();
  });

  it('rejects a short report and completes with a valid one', async () => {
    const { client, view } = await setup('demo-user-test', true);
    await waitFor(() => {
      expect(screen.getByTestId('volunteer-task-report-form')).toBeTruthy();
    });
    await fireEvent.changeText(screen.getByTestId('volunteer-task-report'), 'too short');
    await fireEvent.press(screen.getByTestId('volunteer-task-submit'));
    await waitFor(() => {
      expect(screen.getByTestId('volunteer-task-report-field')).toBeTruthy();
    });
    const before = await container!.repositories.volunteerTasks.getById(mockTaskId);
    if (before.ok && before.value) expect(before.value.status).toBe('accepted');

    await fireEvent.changeText(
      screen.getByTestId('volunteer-task-report'),
      'Delivered the donated items to the family and confirmed receipt.',
    );
    await fireEvent.press(screen.getByTestId('volunteer-task-submit'));
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['volunteers'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <VolunteerTaskScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('volunteer-task-report-saved')).toBeTruthy();
    });
    const after = await container!.repositories.volunteerTasks.getById(mockTaskId);
    if (after.ok && after.value) expect(after.value.status).toBe('completed');
  });

  it('never shows the staff rating to the volunteer', async () => {
    const { client, view } = await setup('demo-user-test', true);
    await act(async () => {
      await container!.repositories.volunteerTasks.update(mockTaskId, {
        status: 'completed',
        report: 'Delivered the donated items to the family and confirmed receipt.',
        completedAt: new Date().toISOString(),
      });
      await reviewTask(deps(), mockTaskId, 'admin', 'admin-1', 4, 5, 'On time', new Date());
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['volunteers'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <VolunteerTaskScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('volunteer-task-rating-private')).toBeTruthy();
    });
    expect(screen.queryByText('On time')).toBeNull();
    expect(screen.queryByText('admin-1')).toBeNull();
  });
});
