// Client preferences only (ADR-0002). No server data, no PII, no tokens.
// Server-side enforcement of visibility/consents lands with P18.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type NumberSystem = 'latn' | 'arab';
/** Only dark exists today (P04). Light/system are offered later. */
export type AppearanceMode = 'dark';
export type ProfileVisibility = 'private' | 'reviewers';
export type NotificationCategory = 'assistance' | 'weddings' | 'marketplace';

export interface NotificationPrefs {
  readonly enabled: boolean;
  readonly assistance: boolean;
  readonly weddings: boolean;
  readonly marketplace: boolean;
}

// - P16.1 additions (separate structures; NotificationPrefs stays intact) -
export type NotificationChannel = 'inApp' | 'push';

export interface NotificationChannelPrefs {
  readonly inApp: boolean;
  readonly push: boolean;
}

export interface QuietHoursPrefs {
  readonly enabled: boolean;
  /** "HH:MM" local wall-clock text. No Date, no timezone. */
  readonly from: string;
  readonly to: string;
}

export const SEARCH_HISTORY_LIMIT = 10;

export interface SettingsState {
  numberSystem: NumberSystem;
  appearance: AppearanceMode;
  visibility: ProfileVisibility;
  /** Optional consent: publishing success stories. Default off. */
  storiesConsent: boolean;
  notifications: NotificationPrefs;
  /** Optional biometric lock for sensitive screens (P06.3). */
  biometricLock: boolean;
  /** Home customization (P07.1). Ids are validated by the home config layer. */
  homeSectionOrder: readonly string[];
  homeSectionVisibility: Readonly<Record<string, boolean>>;
  homeQuickActionVisibility: Readonly<Record<string, boolean>>;
  /** P16.1 — per-category channel switches. Absent key ⇒ domain defaults. */
  notificationChannels: Readonly<Record<string, NotificationChannelPrefs>>;
  /** P16.1 — enablement for categories added after P06 (jobs/volunteers/...). */
  notificationExtraCategories: Readonly<Record<string, boolean>>;
  quietHours: QuietHoursPrefs;
  /** P16.1 — local, capped, clearable. Never exported, never analysed. */
  searchHistory: readonly string[];
  hydrated: boolean;
  setNumberSystem: (value: NumberSystem) => void;
  setAppearance: (value: AppearanceMode) => void;
  setVisibility: (value: ProfileVisibility) => void;
  setStoriesConsent: (value: boolean) => void;
  setNotificationsEnabled: (value: boolean) => void;
  setNotificationCategory: (category: NotificationCategory, value: boolean) => void;
  setBiometricLock: (value: boolean) => void;
  setHomeSectionOrder: (order: readonly string[]) => void;
  setHomeSectionVisible: (id: string, visible: boolean) => void;
  setHomeQuickActionVisible: (id: string, visible: boolean) => void;
  resetHomeSections: () => void;
  setNotificationChannel: (
    category: string,
    channel: NotificationChannel,
    value: boolean,
  ) => void;
  setNotificationExtraCategory: (category: string, value: boolean) => void;
  setQuietHours: (patch: Partial<QuietHoursPrefs>) => void;
  pushSearchHistory: (term: string) => void;
  clearSearchHistory: () => void;
  /**
   * P19.2 — sign-out cleanup. ONLY user-entered local text is cleared.
   * Preferences (appearance/visibility/channels/quietHours/home) are NOT session
   * state and stay. storiesConsent is a CONSENT, not a session: signing out is
   * not a withdrawal, so it stays too. Server-side saves are not stored here.
   */
  clearOnSignOut: () => void;
  /** Internal: used by persist middleware only. */
  _setHydrated: (hydrated: boolean) => void;
}

export const SETTINGS_STORAGE_KEY = 'azib.settings.v1';

const DEFAULT_NOTIFICATIONS: NotificationPrefs = Object.freeze({
  enabled: true,
  assistance: true,
  weddings: true,
  marketplace: false,
});

const DEFAULT_QUIET_HOURS: QuietHoursPrefs = Object.freeze({
  enabled: false,
  from: '22:00',
  to: '07:00',
});

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      numberSystem: 'latn',
      appearance: 'dark',
      visibility: 'private',
      storiesConsent: false,
      notifications: DEFAULT_NOTIFICATIONS,
      biometricLock: false,
      homeSectionOrder: [],
      homeSectionVisibility: {},
      homeQuickActionVisibility: {},
      notificationChannels: {},
      notificationExtraCategories: {},
      quietHours: DEFAULT_QUIET_HOURS,
      searchHistory: [],
      hydrated: false,
      setNumberSystem: (numberSystem) => set({ numberSystem }),
      setAppearance: (appearance) => set({ appearance }),
      setVisibility: (visibility) => set({ visibility }),
      setStoriesConsent: (storiesConsent) => set({ storiesConsent }),
      setNotificationsEnabled: (value) =>
        set((state) => ({ notifications: { ...state.notifications, enabled: value } })),
      setNotificationCategory: (category, value) =>
        set((state) => ({ notifications: { ...state.notifications, [category]: value } })),
      setBiometricLock: (biometricLock) => set({ biometricLock }),
      setHomeSectionOrder: (order) => set({ homeSectionOrder: [...order] }),
      setHomeSectionVisible: (id, visible) =>
        set((state) => ({
          homeSectionVisibility: { ...state.homeSectionVisibility, [id]: visible },
        })),
      setHomeQuickActionVisible: (id, visible) =>
        set((state) => ({
          homeQuickActionVisibility: { ...state.homeQuickActionVisibility, [id]: visible },
        })),
      resetHomeSections: () =>
        set({
          homeSectionOrder: [],
          homeSectionVisibility: {},
          homeQuickActionVisibility: {},
        }),
      setNotificationChannel: (category, channel, value) =>
        set((state) => {
          const current = state.notificationChannels[category] ?? { inApp: true, push: false };
          return {
            notificationChannels: {
              ...state.notificationChannels,
              [category]: { ...current, [channel]: value },
            },
          };
        }),
      setNotificationExtraCategory: (category, value) =>
        set((state) => ({
          notificationExtraCategories: {
            ...state.notificationExtraCategories,
            [category]: value,
          },
        })),
      setQuietHours: (patch) =>
        set((state) => ({ quietHours: { ...state.quietHours, ...patch } })),
      pushSearchHistory: (term) =>
        set((state) => {
          const trimmed = term.trim();
          if (trimmed.length === 0) return {};
          const withoutDuplicate = state.searchHistory.filter((entry) => entry !== trimmed);
          return {
            searchHistory: [trimmed, ...withoutDuplicate].slice(0, SEARCH_HISTORY_LIMIT),
          };
        }),
      clearSearchHistory: () => set({ searchHistory: [] }),
      clearOnSignOut: () => set({ searchHistory: [] }),
      _setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        numberSystem: state.numberSystem,
        appearance: state.appearance,
        visibility: state.visibility,
        storiesConsent: state.storiesConsent,
        notifications: state.notifications,
        biometricLock: state.biometricLock,
        homeSectionOrder: state.homeSectionOrder,
        homeSectionVisibility: state.homeSectionVisibility,
        homeQuickActionVisibility: state.homeQuickActionVisibility,
        notificationChannels: state.notificationChannels,
        notificationExtraCategories: state.notificationExtraCategories,
        quietHours: state.quietHours,
        searchHistory: state.searchHistory,
      }),
      onRehydrateStorage: () => (state) => {
        state?._setHydrated(true);
      },
    },
  ),
);
