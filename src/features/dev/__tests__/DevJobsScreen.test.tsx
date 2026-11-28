import { useEffect } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import {
  ShellProviders,
  createTestQueryClient,
  resetShellStores,
} from '@/features/shell/__tests__/test-utils';
import { useProviderContainer, type ProviderContainer } from '@/providers';
import { useAppModeStore } from '@/stores';
import { registerVolunteer } from '@/features/volunteers/services/registration-service';
import { acceptTask, completeTask } from '@/features/volunteers/services/task-service';
import { emptyAvailability, toggleCell } from '@/features/volunteers/state/availability';
import { DevJobsScreen } from '../DevJobsScreen';

let container: ProviderContainer | null = null;

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn(), navigate: jest.fn() }),
}));

function Probe() {
  const providerContainer = useProviderContainer();
  useEffect(() => {
    container = providerContainer;
  }, [providerContainer]);
  return null;
}

function volunteerDeps() {
  const repos = container!.repositories;
  return { volunteers: repos.volunteers, tasks: repos.volunteerTasks, audit: repos.audit };
}

describe('DevJobsScreen', () => {
  beforeEach(async () => {
    container = null;
    await resetShellStores();
  });

  it('is unavailable outside demo mode', async () => {
    await act(() => {
      useAppModeStore.setState({ mode: 'backend', hydrated: true });
    });
    await render(
      <ShellProviders client={createTestQueryClient()}>
        <Probe />
        <DevJobsScreen />
      </ShellProviders>,
    );
    expect(screen.queryByTestId('dev-jobs-volunteers-empty')).toBeNull();
    expect(screen.getByTestId('dev-jobs-screen')).toBeTruthy();
  });

  it('assigns a volunteer task and reviews it with two axes', async () => {
    const client = createTestQueryClient();
    const view = await render(
      <ShellProviders client={client}>
        <Probe />
        <DevJobsScreen />
      </ShellProviders>,
    );
    await act(async () => {
      await registerVolunteer(volunteerDeps(), {
        userId: 'volunteer-1',
        skillKey: 'marketplace:volunteers.skills.logistics',
        governorateIds: ['sanaa'],
        skills: [],
        helpTypes: ['donation_delivery'],
        availability: toggleCell(emptyAvailability(), 0),
        note: null,
      });
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['dev'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <DevJobsScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('dev-volunteer-volunteer-1')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('dev-volunteer-volunteer-1'));
    await waitFor(() => {
      expect(screen.getByTestId('dev-assign-donation_delivery')).toBeTruthy();
    });
    await fireEvent.press(screen.getByTestId('dev-assign-donation_delivery'));
    await waitFor(() => {
      expect(screen.getByTestId('dev-jobs-message')).toBeTruthy();
    });
    const tasks = await container!.repositories.volunteerTasks.listByVolunteer('volunteer-1');
    expect(tasks.ok).toBe(true);
    if (!tasks.ok) return;
    expect(tasks.value.length).toBe(1);
    const taskId = tasks.value[0]?.id ?? '';
    expect(taskId.length).toBeGreaterThan(0);

    await act(async () => {
      await acceptTask(volunteerDeps(), taskId, 'volunteer-1', new Date());
      await completeTask(
        volunteerDeps(),
        taskId,
        'volunteer-1',
        'Delivered the donated items to the family and confirmed receipt.',
        new Date(),
      );
    });
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['dev'] });
    });
    await view.rerender(
      <ShellProviders client={client}>
        <Probe />
        <DevJobsScreen />
      </ShellProviders>,
    );
    await waitFor(() => {
      expect(screen.getByTestId(`dev-task-review-${taskId}`)).toBeTruthy();
    });
    await fireEvent.changeText(screen.getByTestId(`dev-task-note-${taskId}`), 'On time');
    await fireEvent.press(screen.getByTestId(`dev-task-review-${taskId}`));
    await waitFor(() => {
      expect(screen.getByTestId(`dev-task-rating-${taskId}`)).toBeTruthy();
    });
    const reviewed = await container!.repositories.volunteerTasks.getById(taskId);
    expect(reviewed.ok).toBe(true);
    if (reviewed.ok && reviewed.value) {
      expect(reviewed.value.status).toBe('reviewed');
      expect(reviewed.value.timelinessScore).toBe(4);
      expect(reviewed.value.completionScore).toBe(5);
      expect(reviewed.value.ratingNote).toBe('On time');
    }
  });
});
