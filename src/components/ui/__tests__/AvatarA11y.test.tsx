import { render } from '@testing-library/react-native';
import { Providers } from './test-utils';
import { Avatar } from '../Avatar';

describe('Avatar accessibility (P20.3)', () => {
  it('is a single focusable image element labelled by name', async () => {
    const { getByTestId } = await render(<Avatar name="Ahmed Yemeni" testID="av" />, {
      wrapper: Providers,
    });
    const el = getByTestId('av');
    expect(el.props.accessible).toBe(true);
    expect(el.props.accessibilityRole).toBe('image');
    expect(el.props.accessibilityLabel).toBe('Ahmed Yemeni');
  });

  it('keeps the image role and name label when a photo URI is present', async () => {
    const { getByTestId } = await render(
      <Avatar name="Fatima" uri="file://photo.jpg" testID="av" />,
      { wrapper: Providers },
    );
    const el = getByTestId('av');
    expect(el.props.accessibilityRole).toBe('image');
    expect(el.props.accessibilityLabel).toBe('Fatima');
    expect(el.props.accessible).toBe(true);
  });
});
