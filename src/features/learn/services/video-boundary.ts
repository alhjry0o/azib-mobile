// Learn-local boundary for opening a video URL (owner-approved option B).
// It REUSES the proven allowlist instead of duplicating it, and never touches
// ExternalKind or the partners boundary module.
// Consolidating both expo-linking boundaries is a recorded follow-up item.
import * as Linking from 'expo-linking';
import { AppError, toAppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import { isAllowedExternalUrl } from '@/features/partners/lib/external-links';
import { isAllowedVideoUrl } from '../state/video-links';

export async function openVideoUrl(url: string): Promise<Result<void>> {
  const trimmed = url.trim();
  if (!isAllowedVideoUrl(trimmed) || !isAllowedExternalUrl(trimmed)) {
    return { ok: false, error: AppError.validation({ code: 'VIDEO_URL_BLOCKED' }) };
  }
  try {
    await Linking.openURL(trimmed);
    return ok(undefined);
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}
