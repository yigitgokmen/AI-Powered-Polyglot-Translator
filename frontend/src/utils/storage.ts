import type {
  LocalSessionEntry,
  TranslationHistoryItem,
  User,
} from '../types/api';

const TOKEN_KEY = 'polyglot_auth_token';
const USER_KEY = 'polyglot_auth_user';
const SESSIONS_KEY_PREFIX = 'polyglot_sessions_';
const TRANSLATIONS_KEY_PREFIX = 'polyglot_translations_';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token: string, user: User): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredSessions(userId: number): LocalSessionEntry[] {
  try {
    const raw = localStorage.getItem(`${SESSIONS_KEY_PREFIX}${userId}`);
    return raw ? (JSON.parse(raw) as LocalSessionEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveStoredSessions(userId: number, sessions: LocalSessionEntry[]): void {
  localStorage.setItem(`${SESSIONS_KEY_PREFIX}${userId}`, JSON.stringify(sessions));
}

export function getTranslationHistory(userId?: number): TranslationHistoryItem[] {
  const key = `${TRANSLATIONS_KEY_PREFIX}${userId ?? 'guest'}`;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as TranslationHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveTranslationHistory(
  items: TranslationHistoryItem[],
  userId?: number
): void {
  const key = `${TRANSLATIONS_KEY_PREFIX}${userId ?? 'guest'}`;
  localStorage.setItem(key, JSON.stringify(items.slice(0, 50)));
}
