import { countWords, readingMinutes } from '../reading-time';
import { ALLOWED_VIDEO_PREFIXES, isAllowedVideoUrl } from '../video-links';
import { isAllowedExternalUrl } from '@/features/partners/lib/external-links';

describe('reading time', () => {
  it('returns 0 for empty content and rounds up otherwise', () => {
    expect(countWords('   ')).toBe(0);
    expect(readingMinutes('')).toBe(0);
    expect(readingMinutes('one two three')).toBe(1);
    expect(readingMinutes(Array.from({ length: 201 }, () => 'w').join(' '))).toBe(2);
    expect(readingMinutes('w w w', 0)).toBe(1);
  });
});

describe('video allowlist', () => {
  it('requires HTTPS and the trailing slash prefix', () => {
    expect(isAllowedVideoUrl('https://www.youtube.com/watch?v=abc')).toBe(true);
    expect(isAllowedVideoUrl('https://youtu.be/abc')).toBe(true);
    expect(isAllowedVideoUrl('http://www.youtube.com/watch?v=abc')).toBe(false);
    expect(isAllowedVideoUrl('https://www.youtube.com.evil.com/x')).toBe(false);
    expect(isAllowedVideoUrl('https://youtu.be.evil.com/x')).toBe(false);
    expect(isAllowedVideoUrl('javascript:alert(1)')).toBe(false);
    expect(isAllowedVideoUrl('')).toBe(false);
  });

  it('keeps both prefixes with a trailing slash', () => {
    for (const prefix of ALLOWED_VIDEO_PREFIXES) {
      expect(prefix.endsWith('/')).toBe(true);
      expect(prefix.startsWith('https://')).toBe(true);
    }
  });

  it('is also accepted by the shared external allowlist', () => {
    expect(isAllowedExternalUrl('https://youtu.be/abc')).toBe(true);
    expect(isAllowedExternalUrl('https://www.youtube.com/watch?v=abc')).toBe(true);
    expect(isAllowedExternalUrl('https://youtube.com.evil.com/x')).toBe(false);
  });
});
