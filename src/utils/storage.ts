import { MoodId } from '../types/mood';

const STORAGE_KEYS = {
  userName: 'animo_diario_user_name',
  lastMoodId: 'animo_diario_last_mood',
  preferences: 'animo_diario_preferences',
} as const;

export interface UserPreferences {
  visualMode: 'standard';
  lastUpdatedAt: string;
}

const VALID_MOOD_IDS: MoodId[] = [
  'genial',
  'bien',
  'aburrido',
  'confundido',
  'enojado',
  'triste',
];

export function getStoredUserName(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.userName)?.trim();
    return saved && saved.length > 0 ? saved : null;
  } catch {
    return null;
  }
}

export function saveUserName(name: string): string {
  const cleanName = name.trim();
  if (!cleanName) {
    return '';
  }

  try {
    window.localStorage.setItem(STORAGE_KEYS.userName, cleanName);
    saveUserPreferences({
      visualMode: 'standard',
      lastUpdatedAt: new Date().toISOString(),
    });
  } catch {
    // Ignore storage errors
  }
  return cleanName;
}

export function getStoredLastMood(): MoodId | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.lastMoodId);
    if (saved && VALID_MOOD_IDS.includes(saved as MoodId)) {
      return saved as MoodId;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveLastMood(moodId: MoodId): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.lastMoodId, moodId);
  } catch {
    // Ignore storage errors
  }
}

export function getStoredPreferences(): UserPreferences {
  if (typeof window === 'undefined') {
    return { visualMode: 'standard', lastUpdatedAt: '' };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.preferences);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      return {
        visualMode: parsed.visualMode === 'standard' ? 'standard' : 'standard',
        lastUpdatedAt: typeof parsed.lastUpdatedAt === 'string' ? parsed.lastUpdatedAt : '',
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { visualMode: 'standard', lastUpdatedAt: '' };
}

export function saveUserPreferences(prefs: UserPreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
