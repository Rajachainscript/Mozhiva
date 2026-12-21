import type {
  AppStateSnapshot,
  FavoriteItem,
  HistoryItem,
  MemoryNote,
  UserPreferences,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'ai_message_maker_state_v1';
const MAX_HISTORY_ITEMS = 80;
const MAX_FAVORITES = 120;

export const DEFAULT_PREFERENCES: UserPreferences = {
  writingStyle: 'Natural conversational',
  defaultLanguage: 'English',
  defaultTone: 'Friendly',
  preferredTones: ['Professional', 'Friendly', 'Polite'],
  personalizationEnabled: true,
  notificationsEnabled: false,
  darkMode: false,
};

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  email: '',
  role: '',
};

export const DEFAULT_STATE: AppStateSnapshot = {
  hasCompletedOnboarding: false,
  profile: DEFAULT_PROFILE,
  preferences: DEFAULT_PREFERENCES,
  memory: [],
  history: [],
  favorites: [],
};

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function loadAppState(): AppStateSnapshot {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<AppStateSnapshot>;
    return {
      hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
      profile: {
        ...DEFAULT_PROFILE,
        ...(parsed.profile || {}),
      },
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences || {}),
        preferredTones: Array.isArray(parsed.preferences?.preferredTones)
          ? parsed.preferences.preferredTones
          : DEFAULT_PREFERENCES.preferredTones,
      },
      memory: Array.isArray(parsed.memory) ? parsed.memory : [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, MAX_HISTORY_ITEMS) : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites.slice(0, MAX_FAVORITES) : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveAppState(state: AppStateSnapshot): void {
  try {
    const trimmed: AppStateSnapshot = {
      ...state,
      history: state.history.slice(0, MAX_HISTORY_ITEMS),
      favorites: state.favorites.slice(0, MAX_FAVORITES),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearAllAppData(): AppStateSnapshot {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return { ...DEFAULT_STATE, hasCompletedOnboarding: true };
}

export function exportAppDataJson(state: AppStateSnapshot): void {
  const payload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'Mozhiva — AI Message Maker',
      profile: state.profile,
      preferences: state.preferences,
      memory: state.memory,
      history: state.history,
      favorites: state.favorites,
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mozhiva-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildPersonalizationPayload(
  preferences: UserPreferences,
  memory: MemoryNote[]
) {
  return {
    writingStyle: preferences.writingStyle,
    defaultLanguage: preferences.defaultLanguage,
    preferredTones: preferences.preferredTones,
    personalizationEnabled: preferences.personalizationEnabled,
    memoryItems: memory.map((item) => item.content),
  };
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export type { FavoriteItem, HistoryItem };
