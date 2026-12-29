import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { ListItem } from '../ListItem';
import { SegmentedControl } from '../SegmentedControl';
import { Text } from '../Text';
import { TextInput } from '../form/TextInput';
import { Providers } from './test-utils';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  notificationAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: { Light: 'Light', Medium: 'Medium' },
  NotificationFeedbackType: { Success: 'Success', Error: 'Error' },
}));

const SEGMENTS = [
  { value: 'a' as const, label: 'A' },
  { value: 'b' as const, label: 'B' },
];

describe('P20.2 accessibility guarantees', () => {
  it.each(['sm', 'md', 'lg'] as const)('Button size %s has a >=44dp touch target', async (size) => {
    const { getByRole } = await render(<Button label="Go" size={size} onPress={jest.fn()} />, {
      wrapper: Providers,
    });
    const flat = StyleSheet.flatten(getByRole('button').props.style);
    expect(flat.height).toBeGreaterThanOrEqual(44);
  });

  it('TextInput sm meets the >=44dp touch target', async () => {
    const { getByTestId } = await render(<TextInput size="sm" testID="ti" />, {
      wrapper: Providers,
    });
    const flat = StyleSheet.flatten(getByTestId('ti-container').props.style);
    expect(flat.height).toBeGreaterThanOrEqual(44);
  });

  it('SegmentedControl sm container is >=44dp and segments extend the touch area', async () => {
    const { getByTestId, getAllByRole } = await render(
      <SegmentedControl segments={SEGMENTS} value="a" onChange={jest.fn()} size="sm" testID="seg" />,
      { wrapper: Providers },
    );
    const flat = StyleSheet.flatten(getByTestId('seg').props.style);
    expect(flat.height).toBeGreaterThanOrEqual(44);
    expect(getAllByRole('tab')[0]?.props.hitSlop).toBe(6);
  });

  it('Text allows font scaling up to 200% by default', async () => {
    const { getByText } = await render(<Text>Hello</Text>, { wrapper: Providers });
    const el = getByText('Hello');
    expect(el.props.allowFontScaling).toBe(true);
    expect(el.props.maxFontSizeMultiplier).toBe(2);
  });

  it('Text respects an explicit maxFontSizeMultiplier override', async () => {
    const { getByText } = await render(<Text maxFontSizeMultiplier={1.3}>Hi</Text>, {
      wrapper: Providers,
    });
    expect(getByText('Hi').props.maxFontSizeMultiplier).toBe(1.3);
  });

  it('TextInput associates its visible label with the input for screen readers', async () => {
    const { getByTestId } = await render(<TextInput label="Email" testID="email" />, {
      wrapper: Providers,
    });
    expect(getByTestId('email').props.accessibilityLabel).toBe('Email');
  });

  it('ListItem forwards an accessibility hint', async () => {
    const { getByRole } = await render(
      <ListItem title="Account" accessibilityHint="Opens account settings" onPress={jest.fn()} />,
      { wrapper: Providers },
    );
    expect(getByRole('button').props.accessibilityHint).toBe('Opens account settings');
  });

  it('Icon is exposed as an image only when labelled', async () => {
    // ADR-0010: 'checkCircle' is a VERIFIED name; 'check' is not.
    const { getByRole, queryByRole, rerender } = await render(
      <Icon name="checkCircle" accessibilityLabel="Confirmed" />,
      { wrapper: Providers },
    );
    expect(getByRole('image')).toBeTruthy();
    // rerender re-applies the original wrapper — wrapping again would nest it.
    await rerender(<Icon name="checkCircle" />);
    expect(queryByRole('image')).toBeNull();
  });

  it('Button shows a focus ring (width, not color alone) on keyboard focus', async () => {
    const { getByRole } = await render(<Button label="Go" onPress={jest.fn()} />, {
      wrapper: Providers,
    });
    const btn = getByRole('button');
    await fireEvent(btn, 'focus');
    // Re-query: Pressable recreates its host element on re-render, so the
    // pre-focus snapshot still carries borderWidth 1. Button.tsx already sets
    // borderWidth 2 on focus — the component is correct, the snapshot was stale.
    const flat = StyleSheet.flatten(getByRole('button').props.style);
    expect(flat.borderWidth).toBe(2);
  });
});
