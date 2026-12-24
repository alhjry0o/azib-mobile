// Shared fixtures for the P19.3 HTTP proofs. NO behavioural mock: every call
// hits the real local stack. Kept separate from harness.ts so that file stays
// untouched.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { stackEnv } from './harness';

export interface Actor {
  readonly client: SupabaseClient;
  readonly userId: string;
  readonly accessToken: string;
}

export function anonClient(): SupabaseClient {
  const { url, anonKey } = stackEnv();
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function suffix(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function email(prefix: string): string {
  return `${prefix}-${Date.now()}-${suffix()}@example.invalid`;
}

/** Signs up a fresh account. Confirmations are disabled on the local stack. */
export async function signUpActor(prefix: string, password = 'Contract-Pass-1234'): Promise<Actor> {
  const client = anonClient();
  const { data, error } = await client.auth.signUp({ email: email(prefix), password });
  if (error || !data.session || !data.user) {
    throw new Error(`signUp failed for ${prefix}: ${error?.message ?? 'no session'}`);
  }
  return { client, userId: data.user.id, accessToken: data.session.access_token };
}

export interface FunctionReply {
  readonly status: number;
  readonly body: Record<string, unknown>;
}

/**
 * Calls a local Edge Function with the caller's JWT.
 * A 404 here means the stack is not serving local functions — the message says
 * so explicitly instead of looking like a product failure.
 */
export async function callFunction(
  name: string,
  accessToken: string,
  body: unknown,
): Promise<FunctionReply> {
  const { url, anonKey } = stackEnv();
  const response = await fetch(`${url}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${accessToken}`,
      apikey: anonKey,
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (response.status === 404 && !/"ok"\s*:/.test(text)) {
    throw new Error(
      `Edge function "${name}" was not served at ${url}/functions/v1. ` +
        'The stack must serve local functions (supabase start / functions serve).',
    );
  }
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(text) as Record<string, unknown>;
  } catch {
    parsed = { raw: text };
  }
  return { status: response.status, body: parsed };
}

export function errorCode(reply: FunctionReply): string {
  const error = reply.body.error;
  if (error && typeof error === 'object') {
    const code = (error as Record<string, unknown>).code;
    return typeof code === 'string' ? code : '';
  }
  return '';
}

/** PNG signature followed by padding — a REAL byte payload, not a claim. */
export function pngBytes(totalSize: number): Uint8Array {
  const bytes = new Uint8Array(totalSize);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  return bytes;
}

export function pdfBytes(totalSize: number): Uint8Array {
  const bytes = new Uint8Array(Math.max(totalSize, 8));
  bytes.set([0x25, 0x50, 0x44, 0x66, 0x2d, 0x31, 0x2e, 0x34], 0);
  return bytes;
}

export async function uploadObject(
  actor: Actor,
  bucket: string,
  relativePath: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<void> {
  const blob = new Blob([bytes as unknown as BlobPart], { type: contentType });
  const { error } = await actor.client.storage.from(bucket).upload(relativePath, blob, {
    contentType,
    upsert: true,
  });
  if (error) throw new Error(`upload failed: ${error.message}`);
}

export async function objectExists(
  actor: Actor,
  bucket: string,
  relativePath: string,
): Promise<boolean> {
  const slash = relativePath.lastIndexOf('/');
  const folder = slash >= 0 ? relativePath.slice(0, slash) : '';
  const name = slash >= 0 ? relativePath.slice(slash + 1) : relativePath;
  const { data, error } = await actor.client.storage.from(bucket).list(folder, { limit: 100 });
  if (error) throw new Error(`list failed: ${error.message}`);
  return (data ?? []).some((entry) => entry.name === name);
}
