import type { AppEnv } from '@/config/env';
import type { SupabaseClient } from '@/adapters/supabase/client';
import { createRepositoryContainer, type RepositoryContainer } from '@/repositories';
import {
  createSupabaseAuthProvider,
  createSupabaseDatabaseProvider,
  createSupabaseStorageProvider,
} from './supabase';
import type {
  AiProvider,
  AnalyticsProvider,
  AuthProvider,
  ContentProvider,
  DatabaseProvider,
  EmailProvider,
  FileStorageProvider,
  MapsProvider,
  NotificationProvider,
  PaymentProvider,
  SearchProvider,
  SmsProvider,
} from './contracts';
import {
  createDemoPaymentProvider,
  createMockAiProvider,
  createMockAnalyticsProvider,
  createMockAuthProvider,
  createMockContentProvider,
  createMockDatabaseProvider,
  createMockEmailProvider,
  createMockMapsProvider,
  createMockNotificationProvider,
  createMockSearchProvider,
  createMockSmsProvider,
  createMockStorageProvider,
  withConfig,
  type MockProviderConfig,
} from './mock';
import {
  createNotConnectedAiProvider,
  createNotConnectedAnalyticsProvider,
  createNotConnectedAuthProvider,
  createNotConnectedContentProvider,
  createNotConnectedDatabaseProvider,
  createNotConnectedEmailProvider,
  createNotConnectedMapsProvider,
  createNotConnectedNotificationProvider,
  createNotConnectedPaymentProvider,
  createNotConnectedSearchProvider,
  createNotConnectedSmsProvider,
  createNotConnectedStorageProvider,
} from './not-connected';
import { IntegrationRegistry } from './registry';

export interface ProviderContainer {
  readonly mode: 'demo' | 'backend';
  readonly auth: AuthProvider;
  readonly database: DatabaseProvider;
  readonly storage: FileStorageProvider;
  readonly notification: NotificationProvider;
  readonly payment: PaymentProvider;
  readonly email: EmailProvider;
  readonly sms: SmsProvider;
  readonly analytics: AnalyticsProvider;
  readonly maps: MapsProvider;
  readonly search: SearchProvider;
  readonly ai: AiProvider;
  readonly content: ContentProvider;
  readonly registry: IntegrationRegistry;
  readonly repositories: RepositoryContainer;
  healthCheckAll(): Promise<void>;
}

export interface CreateContainerOptions {
  readonly mode: 'demo' | 'backend';
  readonly env: AppEnv;
  readonly mockConfig?: Partial<MockProviderConfig>;
  /**
   * P18b — ADDITIVE opt-in. Real providers/repositories are used ONLY when a
   * client is injected. Without one, backend mode is byte-for-byte unchanged,
   * which is what keeps container.test.ts green.
   */
  readonly supabaseClient?: SupabaseClient;
}
export function createProviderContainer(options: CreateContainerOptions): ProviderContainer {
  const registry = new IntegrationRegistry();
  const mockConfig = withConfig(options.mockConfig);
  if (options.mode === 'demo') {
    return Object.freeze(buildDemoContainer(registry, mockConfig, options.env));
  }
  return Object.freeze(buildBackendContainer(registry, options.env, options.supabaseClient));
}

function buildDemoContainer(
  registry: IntegrationRegistry,
  mockConfig: MockProviderConfig,
  env: AppEnv,
): ProviderContainer {
  const auth = createMockAuthProvider(mockConfig);
  const database = createMockDatabaseProvider(mockConfig);
  const storage = createMockStorageProvider(mockConfig);
  const notification = createMockNotificationProvider(mockConfig);
  // P09: demo payment lifecycle provider (same contract, demo-only helpers).
  const payment = createDemoPaymentProvider(mockConfig);
  const email = createMockEmailProvider(mockConfig);
  const sms = createMockSmsProvider(mockConfig);
  const analytics = createMockAnalyticsProvider(mockConfig);
  const maps = createMockMapsProvider(mockConfig);
  const search = createMockSearchProvider(mockConfig);
  const ai = createMockAiProvider(mockConfig);
  const content = createMockContentProvider(mockConfig);

  const repositories = createRepositoryContainer({
    mode: 'demo',
    env,
    searchProvider: search,
  });

  for (const name of [
    'auth',
    'database',
    'storage',
    'notification',
    'payment',
    'email',
    'sms',
    'analytics',
    'maps',
    'search',
    'ai',
    'content',
  ] as const) {
    registry.setStatus(name, 'mock');
  }

  return {
    mode: 'demo',
    auth,
    database,
    storage,
    notification,
    payment,
    email,
    sms,
    analytics,
    maps,
    search,
    ai,
    content,
    registry,
    repositories,
    async healthCheckAll(): Promise<void> {
      for (const p of [
        auth,
        database,
        storage,
        notification,
        payment,
        email,
        sms,
        analytics,
        maps,
        search,
        ai,
        content,
      ]) {
        const result = await p.healthCheck();
        registry.setHealthCheck(p.name, result);
      }
    },
  };
}

function buildBackendContainer(
  registry: IntegrationRegistry,
  env: AppEnv,
  supabaseClient?: SupabaseClient,
): ProviderContainer {
  const auth = supabaseClient
    ? createSupabaseAuthProvider(supabaseClient)
    : createNotConnectedAuthProvider();
  const database = supabaseClient
    ? createSupabaseDatabaseProvider(supabaseClient)
    : createNotConnectedDatabaseProvider();
  const storage = supabaseClient
    ? createSupabaseStorageProvider(supabaseClient)
    : createNotConnectedStorageProvider();
  const notification = createNotConnectedNotificationProvider();
  const payment = createNotConnectedPaymentProvider();
  const email = createNotConnectedEmailProvider();
  const sms = createNotConnectedSmsProvider();
  const analytics = createNotConnectedAnalyticsProvider();
  const maps = createNotConnectedMapsProvider();
  const search = createNotConnectedSearchProvider();
  const ai = createNotConnectedAiProvider();
  const content = createNotConnectedContentProvider();

    const repositories = createRepositoryContainer({
    mode: 'backend',
    env,
    searchProvider: search,
    ...(supabaseClient && { supabaseClient }),
  });
  const status = env.isSupabaseConfigured ? 'configured' : 'disabled';
  for (const name of [
    'auth',
    'database',
    'storage',
    'notification',
    'payment',
    'email',
    'sms',
    'analytics',
    'maps',
    'search',
    'ai',
    'content',
  ] as const) {
    registry.setStatus(name, status);
  }

  return {
    mode: 'backend',
    auth,
    database,
    storage,
    notification,
    payment,
    email,
    sms,
    analytics,
    maps,
    search,
    ai,
    content,
    registry,
    repositories,
    async healthCheckAll(): Promise<void> {
      for (const p of [
        auth,
        database,
        storage,
        notification,
        payment,
        email,
        sms,
        analytics,
        maps,
        search,
        ai,
        content,
      ]) {
        const result = await p.healthCheck();
        registry.setHealthCheck(p.name, result);
      }
    },
  };
}
