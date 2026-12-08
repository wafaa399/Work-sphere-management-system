import { CHANGE_EVENT } from '../../../hooks/useLiveData';

export const ACTIVITIES_STORAGE_KEY = 'worksphereActivities';
const MAX_ACTIVITIES = 50;

export type ActivityType =
  | 'employee_added'
  | 'employee_updated'
  | 'employee_removed'
  | 'project_added'
  | 'project_updated'
  | 'task_updated'
  | 'task_completed';

export interface Activity {
  id: string;
  actor: string;
  description: string;
  target?: string;
  type: ActivityType;
  /** ISO timestamp */
  timestamp: string;
}

const VALID_TYPES = new Set<string>([
  'employee_added',
  'employee_updated',
  'employee_removed',
  'project_added',
  'project_updated',
  'task_updated',
  'task_completed',
]);

function isValidActivity(value: unknown): value is Activity {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.actor === 'string' &&
    typeof v.description === 'string' &&
    typeof v.timestamp === 'string' &&
    typeof v.type === 'string' &&
    VALID_TYPES.has(v.type)
  );
}

/** Loads persisted activity entries safely, sorted newest first. */
export function loadActivities(): Activity[] {
  try {
    const raw = localStorage.getItem(ACTIVITIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidActivity)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch {
    return [];
  }
}

/** Prepends a new activity event, persists to localStorage, and notifies live listeners. */
export function recordActivity(entry: Omit<Activity, 'id' | 'timestamp'> & { timestamp?: string }): Activity {
  const activity: Activity = {
    ...entry,
    id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: entry.timestamp ?? new Date().toISOString(),
  };

  try {
    const existing = loadActivities();
    const next = [activity, ...existing].slice(0, MAX_ACTIVITIES);
    localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    /* storage unavailable */
  }

  return activity;
}
