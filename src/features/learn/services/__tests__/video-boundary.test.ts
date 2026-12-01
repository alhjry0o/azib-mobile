import { openVideoUrl } from '../video-boundary';

const mockOpenURL = jest.fn(async (_url: string) => undefined);

jest.mock('expo-linking', () => ({
  openURL: (url: string) => mockOpenURL(url),
}));

describe('learn video boundary', () => {
  beforeEach(() => {
    mockOpenURL.mockClear();
    mockOpenURL.mockImplementation(async () => undefined);
  });

  it('opens an allowlisted HTTPS video URL', async () => {
    const result = await openVideoUrl('https://youtu.be/abc123');
    expect(result.ok).toBe(true);
    expect(mockOpenURL).toHaveBeenCalledWith('https://youtu.be/abc123');
  });

  it('refuses a look-alike host and never calls Linking', async () => {
    const result = await openVideoUrl('https://www.youtube.com.evil.com/x');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.meta.code).toBe('VIDEO_URL_BLOCKED');
    expect(mockOpenURL).not.toHaveBeenCalled();
  });

  it('refuses non-HTTPS and dangerous schemes', async () => {
    expect((await openVideoUrl('http://youtu.be/abc')).ok).toBe(false);
    expect((await openVideoUrl('javascript:alert(1)')).ok).toBe(false);
    expect((await openVideoUrl('   ')).ok).toBe(false);
    expect(mockOpenURL).not.toHaveBeenCalled();
  });

  it('surfaces a Linking failure instead of pretending success', async () => {
    mockOpenURL.mockImplementation(async () => {
      throw new Error('cannot open');
    });
    const result = await openVideoUrl('https://youtu.be/abc');
    expect(result.ok).toBe(false);
  });
});
