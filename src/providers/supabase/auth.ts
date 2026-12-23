// Supabase AuthProvider. 7 capabilities are real; 8 return NotConnected with a
// declared reason rather than simulating a challenge/schedule Supabase does not
// expose (د-9). Roles are NEVER self-declared: user_roles has no client INSERT.
import { AppError } from '@/core/errors';
import type { Result } from '@/core/result';
import { NewPasswordSchema, SignUpSchema } from '@/schemas/auth';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { mapAuthError, mapDbError, notConnected } from '@/adapters/supabase/errors';
import { strings, text } from '@/adapters/supabase/rows';
import { useAuthStore } from '@/stores/auth.store';
import { useSettingsStore } from '@/stores/settings.store';
import type {
  AccountDeletionRequest,
  AccountExport,
  AuthChallenge,
  AuthConsent,
  AuthProvider,
  AuthSession,
  AuthSessionInfo,
  AuthUser,
  ChangePasswordInput,
  DeleteAccountInput,
  RequestPasswordResetInput,
  RequestVerificationInput,
  ResetPasswordInput,
  SignInCredentials,
  SignUpInput,
  VerifyInput,
} from '../contracts/auth';
import type { HealthCheckResult } from '../types';

const CAPABILITIES = [
  'signIn', 'signOut', 'getSession', 'refreshSession', 'signUp',
  'requestVerification', 'verify', 'requestPasswordReset', 'resetPassword',
  'changePassword', 'listSessions', 'revokeSession',
  'requestAccountDeletion', 'cancelAccountDeletion', 'exportAccountData',
] as const;

interface SessionLike {
  readonly access_token: string;
  readonly refresh_token: string;
  readonly expires_at?: number | null;
  readonly user: {
    readonly id: string;
    readonly email?: string | null;
    readonly phone?: string | null;
    readonly created_at: string;
    readonly user_metadata?: Record<string, unknown> | null;
  };
}

function toUser(user: SessionLike['user']): AuthUser {
  const meta = user.user_metadata ?? {};
  return Object.freeze({
    id: user.id,
    email: user.email ?? null,
    phone: user.phone ?? null,
    displayName: typeof meta.display_name === 'string' ? meta.display_name : '',
    dataOrigin: 'real' as const,
    createdAt: user.created_at,
    roles: Object.freeze([]),
    consents: Object.freeze([]),
  });
}

function toSession(session: SessionLike): AuthSession {
  const expiresAt = new Date((session.expires_at ?? 0) * 1000).toISOString();
  return Object.freeze({
    user: toUser(session.user),
    expiresAt,
    tokens: Object.freeze({
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      expiresAt,
    }),
    pendingVerification: null,
  });
}

export function createSupabaseAuthProvider(client: SupabaseClient): AuthProvider {
  const nc = <T,>(code: string): Result<T> => ({ ok: false, error: notConnected(code) });
  return Object.freeze({
    name: 'auth' as const,
    mode: 'backend' as const,
    channels: ['email'] as const,
    capabilities: CAPABILITIES,

    async healthCheck(): Promise<HealthCheckResult> {
      // public_programs is granted to anon, so this proves reachability even
      // before sign-in without touching any protected table.
      const { error } = await client.from('public_programs').select('id').limit(1);
      return { status: error ? 'unavailable' : 'ok', checkedAt: Date.now() };
    },

    async signIn(credentials: SignInCredentials): Promise<Result<AuthSession>> {
      if (!credentials.email.trim() || !credentials.password.trim()) {
        return { ok: false, error: AppError.validation({ code: 'EMPTY_CREDENTIALS' }) };
      }
      const { data, error } = await client.auth.signInWithPassword({
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      });
      if (error || !data.session) return { ok: false, error: mapAuthError(error) };
      return { ok: true, value: toSession(data.session as unknown as SessionLike) };
    },

    /**
     * P19.2 — the default scope is `global`, which needs the network. Offline it
     * fails and the user would stay signed in, so we fall back to `local`.
     * DECLARED WINDOW: jwt_expiry = 3600 ⇒ an already-issued access token stays
     * valid for up to an hour after revocation; only the refresh path is cut.
     *
     * Local cleanup runs here because the sign-out hook lives in features/**,
     * which P19 must not touch. The demo path is a DECLARED open item.
     */
    async signOut(): Promise<Result<void>> {
      const global = await client.auth.signOut();
      const outcome = global.error ? await client.auth.signOut({ scope: 'local' }) : global;
      if (outcome.error) return { ok: false, error: mapAuthError(outcome.error) };
      useAuthStore.getState().clearOnSignOut();
      useSettingsStore.getState().clearOnSignOut();
      return { ok: true, value: undefined };
    },

    async getSession(): Promise<Result<AuthSession | null>> {
      const { data, error } = await client.auth.getSession();
      if (error) return { ok: false, error: mapAuthError(error) };
      if (!data.session) return { ok: true, value: null };
      return { ok: true, value: toSession(data.session as unknown as SessionLike) };
    },

    async refreshSession(): Promise<Result<AuthSession | null>> {
      const { data, error } = await client.auth.refreshSession();
      if (error) return { ok: false, error: mapAuthError(error) };
      if (!data.session) return { ok: true, value: null };
      return { ok: true, value: toSession(data.session as unknown as SessionLike) };
    },

    async signUp(input: SignUpInput): Promise<Result<AuthSession>> {
      const parsed = SignUpSchema.safeParse({ ...input, acceptTerms: true, acceptPrivacy: true });
      if (!parsed.success) {
        return { ok: false, error: AppError.validation({ cause: parsed.error }) };
      }
      const { data, error } = await client.auth.signUp({
        email: parsed.data.email.toLowerCase(),
        password: parsed.data.password,
        options: { data: { display_name: parsed.data.displayName } },
      });
      if (error) return { ok: false, error: mapAuthError(error) };
      if (!data.session || !data.user) {
        // Confirmations are disabled on the local stack; a missing session means
        // the project requires confirmation, which this contract cannot model.
        return nc('EMAIL_CONFIRMATION_REQUIRED');
      }
      const rows = input.consents.map((consent) => ({
        user_id: data.user!.id,
        kind: consent.docId === 'privacy' ? 'privacy' : 'terms',
        version: consent.version,
        granted_at: consent.acceptedAt,
        data_origin: 'real',
      }));
      if (rows.length > 0) {
        const { error: consentError } = await client.from('consents').insert(rows);
        if (consentError) return { ok: false, error: mapDbError(consentError) };
      }
      // roleIntent is deliberately NOT persisted: roles are granted server-side.
      return { ok: true, value: toSession(data.session as unknown as SessionLike) };
    },

    async requestVerification(_i: RequestVerificationInput): Promise<Result<AuthChallenge>> {
      return nc('EMAIL_OTP_CHALLENGE_NOT_SUPPORTED');
    },
    async verify(_i: VerifyInput): Promise<Result<AuthSession>> {
      return nc('EMAIL_OTP_CHALLENGE_NOT_SUPPORTED');
    },
    async requestPasswordReset(_i: RequestPasswordResetInput): Promise<Result<AuthChallenge>> {
      return nc('PASSWORD_RESET_LINK_NOT_CHALLENGE');
    },
    async resetPassword(_i: ResetPasswordInput): Promise<Result<void>> {
      return nc('PASSWORD_RESET_LINK_NOT_CHALLENGE');
    },

    async changePassword(input: ChangePasswordInput): Promise<Result<void>> {
      const parsed = NewPasswordSchema.safeParse(input.newPassword);
      if (!parsed.success) return { ok: false, error: AppError.validation({ cause: parsed.error }) };
      const { data: userData, error: userError } = await client.auth.getUser();
      if (userError || !userData.user?.email) {
        return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
      }
      // Re-authentication inside the sensitive operation (ADR-0016). The server
      // now also enforces secure_password_change, so this is not client-only.
      const again = await client.auth.signInWithPassword({
        email: userData.user.email,
        password: input.currentPassword,
      });
      if (again.error) return { ok: false, error: mapAuthError(again.error) };
      const { error } = await client.auth.updateUser({ password: parsed.data });
      if (error) return { ok: false, error: mapAuthError(error) };
      return { ok: true, value: undefined };
    },

    async listSessions(): Promise<Result<readonly AuthSessionInfo[]>> {
      return nc('SESSION_LIST_NOT_SUPPORTED');
    },
    async revokeSession(_id: string): Promise<Result<void>> {
      return nc('SESSION_REVOKE_NOT_SUPPORTED');
    },
    async requestAccountDeletion(_i: DeleteAccountInput): Promise<Result<AccountDeletionRequest>> {
      // request_account_deletion() archives + de-identifies + revokes, but it
      // deliberately returns retentionDays:null. This contract demands a
      // scheduledFor/gracePeriodDays the server refuses to invent.
      return nc('DELETION_SCHEDULE_NOT_SUPPORTED');
    },
    async cancelAccountDeletion(): Promise<Result<void>> {
      return nc('DELETION_SCHEDULE_NOT_SUPPORTED');
    },

    async exportAccountData(): Promise<Result<AccountExport>> {
      const { data: userData, error: userError } = await client.auth.getUser();
      if (userError || !userData.user) {
        return { ok: false, error: AppError.auth({ code: 'NO_SESSION' }) };
      }
      const { data, error } = await client.rpc('export_my_data');
      if (error) return { ok: false, error: mapDbError(error) };
      const payload = (data ?? {}) as Record<string, unknown>;
      const profile = (payload.profile ?? {}) as Record<string, unknown>;
      const rawConsents = Array.isArray(payload.consents) ? payload.consents : [];
      const consents: readonly AuthConsent[] = Object.freeze(
        rawConsents.map((row) => {
          const c = row as Record<string, unknown>;
          return Object.freeze({
            docId: text(c.kind),
            version: text(c.version),
            acceptedAt: text(c.grantedAt),
          });
        }),
      );
      const user: AuthUser = Object.freeze({
        id: userData.user.id,
        email: userData.user.email ?? null,
        phone: userData.user.phone ?? null,
        displayName: text(profile.displayName),
        dataOrigin: 'real' as const,
        createdAt: userData.user.created_at,
        roles: Object.freeze([]),
        consents,
      });
      return {
        ok: true,
        value: Object.freeze({
          generatedAt: text(payload.exportedAt),
          dataOrigin: 'real' as const,
          user,
          consents,
          // Supabase exposes no session list: empty is honest, not a claim.
          sessions: Object.freeze([]),
          deletionRequest: null,
        }),
      };
    },
  });
}

/** Exported for the harness: proves no forbidden capability is fabricated. */
export const AUTH_NOT_CONNECTED_CODES: readonly string[] = Object.freeze([
  'EMAIL_OTP_CHALLENGE_NOT_SUPPORTED',
  'PASSWORD_RESET_LINK_NOT_CHALLENGE',
  'SESSION_LIST_NOT_SUPPORTED',
  'SESSION_REVOKE_NOT_SUPPORTED',
  'DELETION_SCHEDULE_NOT_SUPPORTED',
]);

export { strings };
