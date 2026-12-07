import { SEED_DATA } from '../data/mock/seedData';
import { ImpactOSData } from '../types';

const STORAGE_KEY = 'impactos_workspace_v1';

export function loadImpactOSData(): ImpactOSData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
      return SEED_DATA;
    }
    const parsed = JSON.parse(raw) as Partial<ImpactOSData>;
    return {
      programs: parsed.programs ?? SEED_DATA.programs,
      projects: parsed.projects ?? SEED_DATA.projects,
      beneficiaries: parsed.beneficiaries ?? SEED_DATA.beneficiaries,
      activities: parsed.activities ?? SEED_DATA.activities,
      coachingPathways: parsed.coachingPathways ?? SEED_DATA.coachingPathways,
      indicators: parsed.indicators ?? SEED_DATA.indicators,
      tasks: parsed.tasks ?? SEED_DATA.tasks,
      documents: parsed.documents ?? SEED_DATA.documents,
      notifications: parsed.notifications ?? SEED_DATA.notifications,
      settings: { ...SEED_DATA.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return SEED_DATA;
  }
}

export function saveImpactOSData(data: ImpactOSData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function resetImpactOSData(): ImpactOSData {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
  } catch {
    // Ignore storage quota errors
  }
  return SEED_DATA;
}
