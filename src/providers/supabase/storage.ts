// Supabase Storage. The object path MUST start with the owner's uid (0041).
// The local file is read with fetch(file://…) -> Blob, so NO new native boundary
// is introduced (ADR-0022). FileBody accepts Blob (verified .d.ts).
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { currentUserId } from '@/adapters/supabase/session';
import { mapDbError } from '@/adapters/supabase/errors';
import type { FileStorageProvider, FileUploadOptions, UploadedFile } from '../contracts/storage';
import type { HealthCheckResult } from '../types';

const BUCKETS = [
  'application-docs', 'partner-verification', 'souk-photos', 'cv', 'avatars-public-optional',
] as const;
type Bucket = (typeof BUCKETS)[number];
const DEFAULT_BUCKET: Bucket = 'application-docs';
const PUBLIC_BUCKET: Bucket = 'avatars-public-optional';
const SIGNED_URL_SECONDS = 3600;

/**
 * `path` may be "<bucket>/<name>". A recognised first segment selects the
 * bucket; anything else is a relative name inside the default bucket. This is
 * an additive convention — the contract type is unchanged.
 */
function resolveTarget(path: string | undefined): { bucket: Bucket; name: string } {
  const raw = (path ?? '').replace(/^\/+/, '');
  const [first, ...rest] = raw.split('/');
  if (first && (BUCKETS as readonly string[]).includes(first) && rest.length > 0) {
    return { bucket: first as Bucket, name: rest.join('/') };
  }
  const fallback = `file-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return { bucket: DEFAULT_BUCKET, name: raw.length > 0 ? raw : fallback };
}

function splitFileId(fileId: string): { bucket: Bucket; path: string } | null {
  const [first, ...rest] = fileId.replace(/^\/+/, '').split('/');
  if (!first || !(BUCKETS as readonly string[]).includes(first) || rest.length === 0) return null;
  return { bucket: first as Bucket, path: rest.join('/') };
}

export function createSupabaseStorageProvider(client: SupabaseClient): FileStorageProvider {
  return Object.freeze({
    name: 'storage' as const,
    mode: 'backend' as const,
    capabilities: ['uploadFile', 'deleteFile', 'getPublicUrl'] as const,

    async healthCheck(): Promise<HealthCheckResult> {
      const { error } = await client.storage.from(PUBLIC_BUCKET).list('', { limit: 1 });
      return { status: error ? 'unavailable' : 'ok', checkedAt: Date.now() };
    },

    async uploadFile(localUri: string, options?: FileUploadOptions): Promise<Result<UploadedFile>> {
      if (!localUri.trim()) return { ok: false, error: AppError.validation({ code: 'EMPTY_URI' }) };
      const uid = await currentUserId(client);
      if (!uid) return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
      const target = resolveTarget(options?.path);
      let blob: Blob;
      try {
        const response = await fetch(localUri);
        blob = await response.blob();
      } catch (caught) {
        return { ok: false, error: AppError.network({ code: 'LOCAL_FILE_UNREADABLE', cause: caught }) };
      }
      const contentType = options?.contentType ?? (blob.type || 'application/octet-stream');
      const objectPath = `${uid}/${target.name}`;
      const { error } = await client.storage
        .from(target.bucket)
        .upload(objectPath, blob, { contentType, upsert: false });
      if (error) return { ok: false, error: mapDbError(error) };
      const url = await readUrl(client, target.bucket, objectPath);
      if (!url.ok) return url;
      return {
        ok: true,
        value: Object.freeze({
          id: `${target.bucket}/${objectPath}`,
          url: url.value,
          size: blob.size,
          contentType,
          dataOrigin: 'real' as const,
        }),
      };
    },

    async deleteFile(fileId: string): Promise<Result<void>> {
      const target = splitFileId(fileId);
      if (!target) return { ok: false, error: AppError.notFound({ code: 'FILE_NOT_FOUND' }) };
      const { error } = await client.storage.from(target.bucket).remove([target.path]);
      if (error) return { ok: false, error: mapDbError(error) };
      return { ok: true, value: undefined };
    },

    async getPublicUrl(fileId: string): Promise<Result<string>> {
      const target = splitFileId(fileId);
      if (!target) return { ok: false, error: AppError.notFound({ code: 'FILE_NOT_FOUND' }) };
      return readUrl(client, target.bucket, target.path);
    },
  });
}

/** Public bucket -> durable URL. Private bucket -> time-limited signed URL. */
async function readUrl(
  client: SupabaseClient,
  bucket: Bucket,
  path: string,
): Promise<Result<string>> {
  if (bucket === PUBLIC_BUCKET) {
    return { ok: true, value: client.storage.from(bucket).getPublicUrl(path).data.publicUrl };
  }
  const { data, error } = await client.storage.from(bucket).createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error || !data) return { ok: false, error: mapDbError(error ?? { code: 'PGRST116' }) };
  return { ok: true, value: data.signedUrl };
}
