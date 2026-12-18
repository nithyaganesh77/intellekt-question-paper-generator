import {
  DEFAULT_ACADEMIC_SESSION,
  DEFAULT_ACADEMY_NAME,
  DEFAULT_GEMINI_URL,
} from '../constants/boards';
import { AppSettings } from '../types/exam';
import { validateGeminiUrl } from '../utils/validation';

const SETTINGS_STORAGE_KEY = 'intellekt_qpg_settings_v1';

export function getDefaultAppSettings(): AppSettings {
  return {
    theme: 'light',
    geminiUrl: DEFAULT_GEMINI_URL,
    customSubjects: [],
    defaultAcademyName: DEFAULT_ACADEMY_NAME,
    defaultAcademicSession: DEFAULT_ACADEMIC_SESSION,
  };
}

export function loadAppSettings(): AppSettings {
  const defaults = getDefaultAppSettings();
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaults;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const urlCheck = parsed.geminiUrl
      ? validateGeminiUrl(parsed.geminiUrl)
      : { valid: false };

    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      geminiUrl:
        urlCheck.valid && urlCheck.normalizedUrl
          ? urlCheck.normalizedUrl
          : DEFAULT_GEMINI_URL,
      customSubjects: Array.isArray(parsed.customSubjects)
        ? parsed.customSubjects.filter(
            (s): s is string => typeof s === 'string' && s.trim().length > 0
          )
        : [],
      defaultAcademyName:
        typeof parsed.defaultAcademyName === 'string' &&
        parsed.defaultAcademyName.trim()
          ? /^intellekt\s+academy/i.test(parsed.defaultAcademyName.trim())
            ? DEFAULT_ACADEMY_NAME
            : parsed.defaultAcademyName
          : DEFAULT_ACADEMY_NAME,
      defaultAcademicSession:
        typeof parsed.defaultAcademicSession === 'string' &&
        parsed.defaultAcademicSession.trim()
          ? parsed.defaultAcademicSession
          : DEFAULT_ACADEMIC_SESSION,
    };
  } catch {
    return defaults;
  }
}

export function saveAppSettings(settings: AppSettings): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota/storage errors gracefully
  }
}

export function clearAppSettings(): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}
