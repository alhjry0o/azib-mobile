import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme';
import { StatusTimeline } from '../StatusTimeline';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 320, height: 640 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function renderTimeline(entries: readonly { id: string; status: string; at: string }[]) {
  return await render(
    <SafeAreaProvider initialMetrics={initialMetrics}>
      <ThemeProvider>
        <StatusTimeline createdAt="2026-06-01T00:00:00.000Z" entries={entries} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
}

describe('StatusTimeline', () => {
  it('always renders the creation node', async () => {
    await renderTimeline([]);
    expect(screen.getByTestId('status-timeline')).toBeTruthy();
    expect(screen.getByTestId('timeline-node-draft-0')).toBeTruthy();
  });

  it('hides the committee detail behind the applicant wording', async () => {
  const committeeView = await renderTimeline([
    { id: 'e1', status: 'committee_review', at: '2026-06-02T00:00:00.000Z' },
  ]);
  const committeeLabel = committeeView.getByTestId('timeline-label-committee_review-1').props
    .children;
  await committeeView.unmount();

  const reviewView = await renderTimeline([
    { id: 'e2', status: 'under_review', at: '2026-06-02T00:00:00.000Z' },
  ]);
  const reviewLabel = reviewView.getByTestId('timeline-label-under_review-1').props.children;

  expect(committeeLabel).toBe(reviewLabel);
});

  it('never renders a disbursement status as an application stage', async () => {
    await renderTimeline([
      { id: 'e1', status: 'paid_recorded', at: '2026-06-02T00:00:00.000Z' },
    ]);
    // Falls back to the raw key path instead of calling toApplicantView with a
    // disbursement status — the hook filters these out in production.
    expect(screen.getByTestId('timeline-node-paid_recorded-1')).toBeTruthy();
    expect(screen.queryByTestId('timeline-node-completed-1')).toBeNull();
  });
});
