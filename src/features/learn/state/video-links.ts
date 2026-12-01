// Pure video-link validation. HTTPS + trailing-slash prefixes only, so a
// look-alike host such as youtube.com.evil.com can never pass.
// The confirm dialog and the boundary call land in P15.2.
export const ALLOWED_VIDEO_PREFIXES: readonly string[] = Object.freeze([
  'https://www.youtube.com/',
  'https://youtu.be/',
] as const);

export function isAllowedVideoUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length === 0) return false;
  return ALLOWED_VIDEO_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
}

export function videoConfirmTitleKey(): string {
  return 'learn:video.confirmTitle';
}

export function videoConfirmDescriptionKey(): string {
  return 'learn:video.confirmDescription';
}
