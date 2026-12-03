import AsyncStorage from '@react-native-async-storage/async-storage';
import { act } from '@testing-library/react-native';
import { SEARCH_HISTORY_LIMIT, useSettingsStore } from '../settings.store';

describe('settings.store — P16 additions', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    await act(() => {
      useSettingsStore.setState({
        notifications: { enabled: true, assistance: true, weddings: true, marketplace: false },
        notificationChannels: {},
        notificationExtraCategories: {},
        quietHours: { enabled: false, from: '22:00', to: '07:00' },
        searchHistory: [],
        hydrated: true,
      });
    });
  });

  it('keeps the legacy notification shape untouched', () => {
    const state = useSettingsStore.getState();
    expect(state.notifications).toEqual({
      enabled: true,
      assistance: true,
      weddings: true,
      marketplace: false,
    });
  });

  it('sets a channel without touching the other channel or category', async () => {
    await act(() => {
      useSettingsStore.getState().setNotificationChannel('assistance', 'push', true);
    });
    expect(useSettingsStore.getState().notificationChannels.assistance).toEqual({
      inApp: true,
      push: true,
    });
    await act(() => {
      useSettingsStore.getState().setNotificationChannel('assistance', 'inApp', false);
    });
    expect(useSettingsStore.getState().notificationChannels.assistance).toEqual({
      inApp: false,
      push: true,
    });
    expect(useSettingsStore.getState().notificationChannels.weddings).toBeUndefined();
  });

  it('stores extra categories and quiet hours', async () => {
    await act(() => {
      useSettingsStore.getState().setNotificationExtraCategory('learn', true);
      useSettingsStore.getState().setQuietHours({ enabled: true, from: '23:00' });
    });
    expect(useSettingsStore.getState().notificationExtraCategories.learn).toBe(true);
    expect(useSettingsStore.getState().quietHours).toEqual({
      enabled: true,
      from: '23:00',
      to: '07:00',
    });
  });

  it('caps search history, dedupes, and ignores blank terms', async () => {
    await act(() => {
      for (let i = 0; i < SEARCH_HISTORY_LIMIT + 5; i += 1) {
        useSettingsStore.getState().pushSearchHistory(`term-${i}`);
      }
      useSettingsStore.getState().pushSearchHistory('   ');
    });
    const history = useSettingsStore.getState().searchHistory;
    expect(history.length).toBe(SEARCH_HISTORY_LIMIT);
    expect(history[0]).toBe(`term-${SEARCH_HISTORY_LIMIT + 4}`);
    await act(() => {
      useSettingsStore.getState().pushSearchHistory('term-12');
    });
    const deduped = useSettingsStore.getState().searchHistory;
    expect(deduped[0]).toBe('term-12');
    expect(deduped.filter((entry) => entry === 'term-12').length).toBe(1);
  });

  it('clears search history completely', async () => {
    await act(() => {
      useSettingsStore.getState().pushSearchHistory('قاعة'); // i18n-allow-arabic
    });
    expect(useSettingsStore.getState().searchHistory.length).toBe(1);
    await act(() => {
      useSettingsStore.getState().clearSearchHistory();
    });
    expect(useSettingsStore.getState().searchHistory).toEqual([]);
  });
});
