// ALL expo-file-system / expo-sharing calls live here.
// Native: write the JSON into the app document directory, then open the share
// sheet when available. Web: Blob download (no native module needed).
import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { AppError, toAppError } from '@/core/errors';
import type { Result } from '@/core/result';

export interface SavedExport {
  readonly uri: string;
  readonly shared: boolean;
}

function downloadOnWeb(fileName: string, json: string): Result<SavedExport> {
  try {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
    return { ok: true, value: { uri: fileName, shared: true } };
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

export async function saveAndShareExport(
  fileName: string,
  json: string,
): Promise<Result<SavedExport>> {
  if (Platform.OS === 'web') return downloadOnWeb(fileName, json);
  try {
    const file = new File(Paths.document, fileName);
    file.create({ overwrite: true });
    await file.write(json);
    const uri = file.uri;
    const available = await Sharing.isAvailableAsync();
    if (!available) return { ok: true, value: { uri, shared: false } };
    await Sharing.shareAsync(uri, {
      mimeType: 'application/json',
      dialogTitle: fileName,
      UTI: 'public.json',
    });
    return { ok: true, value: { uri, shared: true } };
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

// ============================================================
// P14.3 — additive extension (option B). The two functions above stay
// byte-for-byte unchanged so P06 callers and tests are untouched.
// Folder is Paths.document (NOT cache), matching the real module.
// ============================================================

export interface ExportFileOptions {
  readonly mimeType?: string;
  readonly uti?: string;
  readonly dialogTitle?: string;
}

const DEFAULT_MIME_TYPE = 'application/json';
const DEFAULT_UTI = 'public.json';

/** New web helper: accepts a mime type. Does NOT touch downloadOnWeb. */
function downloadTextOnWeb(
  fileName: string,
  content: string,
  mimeType: string,
): Result<SavedExport> {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
    return { ok: true, value: { uri: fileName, shared: true } };
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

/** Write any text file locally, then share it. No network, no upload. */
export async function saveAndShareTextFile(
  fileName: string,
  content: string,
  options: ExportFileOptions = {},
): Promise<Result<SavedExport>> {
  const mimeType = options.mimeType ?? DEFAULT_MIME_TYPE;
  const uti = options.uti ?? DEFAULT_UTI;
  const dialogTitle = options.dialogTitle ?? fileName;
  if (!fileName.trim()) {
    return { ok: false, error: AppError.validation({ code: 'EMPTY_FILE_NAME' }) };
  }
  if (Platform.OS === 'web') return downloadTextOnWeb(fileName, content, mimeType);
  try {
    const file = new File(Paths.document, fileName);
    file.create({ overwrite: true });
    await file.write(content);
    const uri = file.uri;
    const available = await Sharing.isAvailableAsync();
    if (!available) return { ok: true, value: { uri, shared: false } };
    await Sharing.shareAsync(uri, { mimeType, dialogTitle, UTI: uti });
    return { ok: true, value: { uri, shared: true } };
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

/**
 * Share a file that already exists (e.g. a PDF produced elsewhere).
 * Performs no write. On web there is no native file to hand over, so the
 * result honestly reports shared:false instead of pretending.
 */
export async function shareExistingFile(
  uri: string,
  options: ExportFileOptions = {},
): Promise<Result<SavedExport>> {
  if (!uri.trim()) {
    return { ok: false, error: AppError.validation({ code: 'EMPTY_URI' }) };
  }
  if (Platform.OS === 'web') return { ok: true, value: { uri, shared: false } };
  try {
    const available = await Sharing.isAvailableAsync();
    if (!available) return { ok: true, value: { uri, shared: false } };
    await Sharing.shareAsync(uri, {
      mimeType: options.mimeType ?? DEFAULT_MIME_TYPE,
      dialogTitle: options.dialogTitle ?? uri,
      UTI: options.uti ?? DEFAULT_UTI,
    });
    return { ok: true, value: { uri, shared: true } };
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}
