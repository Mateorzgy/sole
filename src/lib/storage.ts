import { DiarySession, UserProfile } from '../types';
import { DEFAULT_LOCATION } from './weatherApi';

const PROFILE_KEY = 'sole_profile_v1';
const DIARY_KEY = 'sole_diary_v1';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Solcito',
  skinType: 3,
  defaultSpf: 30,
  defaultSurface: 'city',
  onboardingDone: false,
  savedLocation: DEFAULT_LOCATION,
  locationCustomized: false,
};

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    const isOldDefault =
      !parsed.locationCustomized &&
      parsed.savedLocation?.name === 'Buenos Aires' &&
      parsed.savedLocation?.latitude === -34.6037;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      savedLocation:
        isOldDefault || !parsed.savedLocation ? DEFAULT_LOCATION : parsed.savedLocation,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDiary(): DiarySession[] {
  try {
    const raw = localStorage.getItem(DIARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDiary(sessions: DiarySession[]): void {
  try {
    localStorage.setItem(DIARY_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors
  }
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getAccumulatedDoseForDate(sessions: DiarySession[], dateStr: string): number {
  return sessions
    .filter((s) => s.date === dateStr)
    .reduce((acc, s) => acc + Math.max(0, s.dosePctMed), 0);
}
