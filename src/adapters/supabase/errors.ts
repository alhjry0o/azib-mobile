// Maps PostgREST / GoTrue / Storage failures onto the existing AppError kinds.
// Structural detection only: no runtime import of any Supabase error class, so
// this module never pulls the SDK into the default Jest project.
import { AppError } from '@/core/errors';

export interface DbErrorShape {
  readonly code?: string;
  readonly message?: string;
  readonly details?: string;
  readonly hint?: string;
  readonly status?: number;
}

export function asDbError(error: unknown): DbErrorShape {
  if (error !== null && typeof error === 'object') return error as DbErrorShape;
  return {};
}

/** PGRST116 = maybeSingle/single found no row. Not a failure by itself. */
export function isNoRows(error: unknown): boolean {
  return asDbError(error).code === 'PGRST116';
}

const FORBIDDEN_MESSAGES: readonly string[] = [
  'CLIENT_WRITE_FORBIDDEN',
  'NOT_BENEFICIARY',
  'NOT_DONATION_OWNER',
  'AUDIT_TARGET_FORBIDDEN',
  'APPLICATION_FORBIDDEN',
  'NO_SESSION',
];

const CONFLICT_MESSAGES: readonly string[] = [
  'INVALID_TRANSITION',
  'AMOUNT_OUT_OF_RANGE',
  'PROGRAM_NOT_OPEN',
  'INVALID_OUTCOME',
];

function fromRaise(message: string): AppError {
  if (FORBIDDEN_MESSAGES.some((m) => message.includes(m))) {
    return AppError.forbidden({ code: 'SERVER_REFUSED', context: { message } });
  }
  if (CONFLICT_MESSAGES.some((m) => message.includes(m))) {
    return AppError.conflict({ code: 'SERVER_CONFLICT', context: { message } });
  }
  return AppError.validation({ code: 'SERVER_REJECTED', context: { message } });
}

/**
 * A missing column grant raises 42501 BEFORE any policy runs, so Forbidden is
 * the honest kind for it (backend ADR-0009 / ADR-0016).
 */
export function mapDbError(error: unknown): AppError {
  const e = asDbError(error);
  const code = e.code ?? '';
  const message = e.message ?? '';
  const meta = { code: code.length > 0 ? code : 'DB_ERROR', context: { message } };
  if (code === '42501') return AppError.forbidden(meta);
  if (code === '23505') return AppError.conflict(meta);
  if (code === '23514' || code === '23503' || code === '22P02' || code === '22023') {
    return AppError.validation(meta);
  }
  if (code === 'PGRST116') return AppError.notFound(meta);
  if (code === 'P0001') return fromRaise(message);
  if (code === '42501' || e.status === 403) return AppError.forbidden(meta);
  if (e.status === 404) return AppError.notFound(meta);
  if (e.status === 401) return AppError.auth(meta);
  if (message.toLowerCase().includes('fetch')) return AppError.network(meta);
  return AppError.unknown(meta);
}

/** GoTrue failures carry a status but no PostgREST code. */
export function mapAuthError(error: unknown): AppError {
  const e = asDbError(error);
  const status = e.status ?? 0;
  const meta = { code: 'AUTH_FAILED', context: { message: e.message ?? '' } };
  if (status === 400 || status === 401) return AppError.auth(meta);
  if (status === 422) return AppError.validation(meta);
  if (status === 409) return AppError.conflict(meta);
  if (status === 429) return AppError.conflict({ ...meta, code: 'AUTH_RATE_LIMITED' });
  return mapDbError(error);
}

export function notConnected(code: string): AppError {
  return AppError.notConnected({ code });
}

export function forbidden(code: string): AppError {
  return AppError.forbidden({ code });
}

export function validation(code: string, cause?: unknown): AppError {
  return AppError.validation({ code, cause });
}
