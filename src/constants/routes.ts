// Single source of truth for all app routes (P05 → P16).
// No Arabic strings here. href() casts to expo-router's Href so typed-routes
// generation (when present) stays satisfied without duplicating path literals.
import type { Href } from 'expo-router';
import type { IconName } from '@/components/ui';

export const ROUTES = {
  root: '/',
  onboarding: '/(onboarding)',
  signIn: '/(auth)/sign-in',
  auth: {
    welcome: '/(auth)/welcome',
    signIn: '/(auth)/sign-in',
    signUp: '/(auth)/sign-up',
    verify: '/(auth)/verify',
    forgotPassword: '/(auth)/forgot-password',
    resetPassword: '/(auth)/reset-password',
  },
  tabs: {
    home: '/(tabs)',
    services: '/(tabs)/services',
    weddings: '/(tabs)/weddings',
    partners: '/(tabs)/partners',
    account: '/(tabs)/account',
  },
  profile: { root: '/profile', edit: '/profile/edit' },
  assistance: {
    root: '/assistance',
    conditions: '/assistance/conditions',
    preCheck: '/assistance/pre-check',
    new: '/assistance/new',
    mine: '/assistance/mine',
    detail: (id: string): string => `/assistance/${id}`,
    infoRequest: (id: string): string => `/assistance/${id}/info-request`,
    decision: (id: string): string => `/assistance/${id}/decision`,
    appeal: (id: string): string => `/assistance/${id}/appeal`,
  },
  programs: {
    root: '/programs',
    donations: '/programs/donations',
    receipts: '/programs/receipts',
    disbursements: '/programs/disbursements',
    impact: '/programs/impact',
    providerRequirements: '/programs/provider-requirements',
    detail: (id: string): string => `/programs/${id}`,
    kind: (kind: string): string => `/programs/kind/${kind}`,
    donate: (id: string): string => `/programs/donate/${id}`,
  },
  weddings: {
    root: '/weddings',
    new: '/weddings/new',
    detail: (id: string): string => `/weddings/${id}`,
    members: (id: string): string => `/weddings/${id}/members`,
    polls: (id: string): string => `/weddings/${id}/polls`,
    budget: (id: string): string => `/weddings/${id}/budget`,
    agreement: (id: string): string => `/weddings/${id}/agreement`,
    chat: (id: string): string => `/weddings/${id}/chat`,
    countdown: (id: string): string => `/weddings/${id}/countdown`,
    completion: (id: string): string => `/weddings/${id}/completion`,
    services: (id: string): string => `/weddings/${id}/services`,
  },
  partners: {
    root: '/partners',
    saved: '/partners/saved',
    register: '/partners/register',
    dashboard: '/partners/dashboard',
    ambassador: '/partners/ambassador',
    offerNew: '/partners/offers/new',
    offerEdit: (offerId: string): string => `/partners/offers/edit/${offerId}`,
    profile: (id: string): string => `/partners/${id}`,
    offers: (id: string): string => `/partners/${id}/offers`,
    offer: (offerId: string): string => `/partners/offers/${offerId}`,
  },
  souk: {
    root: '/souk',
    new: '/souk/new',
    mine: '/souk/mine',
    requests: '/souk/requests',
    inbox: '/souk/inbox',
    detail: (id: string): string => `/souk/${id}`,
    request: (id: string): string => `/souk/${id}/request`,
    report: (id: string): string => `/souk/${id}/report`,
    coordination: (requestId: string): string => `/souk/coordination/${requestId}`,
    handover: (requestId: string): string => `/souk/handover/${requestId}`,
  },
  jobs: {
    root: '/jobs',
    new: '/jobs/new',
    saved: '/jobs/saved',
    applications: '/jobs/applications',
    detail: (id: string): string => `/jobs/${id}`,
    apply: (id: string): string => `/jobs/${id}/apply`,
    applicants: (id: string): string => `/jobs/${id}/applicants`,
    report: (id: string): string => `/jobs/${id}/report`,
  },
  volunteers: {
    root: '/volunteers',
    register: '/volunteers/register',
    task: (taskId: string): string => `/volunteers/tasks/${taskId}`,
  },
  tools: {
    root: '/tools',
    calculator: '/tools/calculator',
    plan: (planId: string): string => `/tools/calculator/${planId}`,
    compare: '/tools/compare',
    guide: '/tools/guide',
  },
  learn: {
    root: '/learn',
    saved: '/learn/saved',
    category: (key: string): string => `/learn/category/${key}`,
    article: (slug: string): string => `/learn/article/${slug}`,
  },
  initiatives: { root: '/initiatives' },
  impact: { root: '/impact', stories: '/impact/stories' },
  // P16.2: the notification center owns /notifications; the (features)
  // placeholder was removed. Search stays a placeholder until P16.3.
  notifications: {
    root: '/notifications',
    preferences: '/notifications/preferences',
  },
  settings: {
    root: '/settings',
    account: '/settings/account',
    language: '/settings/language',
    appearance: '/settings/appearance',
    numbers: '/settings/numbers',
    notifications: '/settings/notifications',
    privacy: '/settings/privacy',
    help: '/settings/help',
    about: '/settings/about',
    security: '/settings/security',
    devices: '/settings/devices',
    deleteAccount: '/settings/delete-account',
    exportData: '/settings/export-data',
  },
  legal: {
    terms: '/legal/terms',
    privacy: '/legal/privacy',
    eligibility: '/legal/eligibility',
    weddingsWithdrawal: '/legal/weddings-withdrawal',
    souk: '/legal/souk',
  },
  features: {
    assistance: '/assistance',
    souk: '/souk',
    jobs: '/jobs',
    volunteers: '/volunteers',
    learn: '/learn',
    calculator: '/tools/calculator',
    guide: '/tools/guide',
    notifications: '/notifications',
    search: '/(features)/search',
  },
  staff: '/(staff)',
  dev: '/(dev)',
  devIntegrations: '/(dev)/integrations',
  devAuth: '/(dev)/auth',
  devAssistance: '/(dev)/assistance',
  devFinance: '/(dev)/finance',
  devPartners: '/(dev)/partners',
  devSouk: '/(dev)/souk',
  devJobs: '/(dev)/jobs',
  gallery: '/(dev)/gallery',
  maintenance: '/maintenance',
  notFound: '/+not-found',
} as const;

export function href(path: string): Href {
  return path as Href;
}

export function legalDocPath(slug: string): string {
  return `/legal/${slug}`;
}

export const TAB_ORDER = ['home', 'services', 'weddings', 'partners', 'account'] as const;
export type TabKey = (typeof TAB_ORDER)[number];

export interface TabConfig {
  readonly key: TabKey;
  readonly route: string;
  readonly path: string;
  readonly icon: IconName;
  readonly labelKey: string;
  readonly center?: boolean;
}

export const TABS: readonly TabConfig[] = [
  { key: 'home', route: ROUTES.tabs.home, path: '/', icon: 'home', labelKey: 'common:shell.tabs.home' },
  { key: 'services', route: ROUTES.tabs.services, path: '/services', icon: 'menu', labelKey: 'common:shell.tabs.services' },
  { key: 'weddings', route: ROUTES.tabs.weddings, path: '/weddings', icon: 'heart', labelKey: 'common:shell.tabs.weddings', center: true },
  { key: 'partners', route: ROUTES.tabs.partners, path: '/partners', icon: 'users', labelKey: 'common:shell.tabs.partners' },
  { key: 'account', route: ROUTES.tabs.account, path: '/account', icon: 'user', labelKey: 'common:shell.tabs.account' },
] as const;
