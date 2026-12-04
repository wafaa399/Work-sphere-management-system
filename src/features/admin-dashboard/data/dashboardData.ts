/**
 * Read-only mock data for the Admin Dashboard visualisations.
 * Project & task data here is display-only — the Project Hub (Person 3) and
 * Tasks Board (Person 4) own the real project/task management features.
 */

export const TOTAL_PROJECTS = 4;

export interface MomentumPoint {
  week: string;
  completed: number;
  inProgress: number;
  created: number;
}

/** Weekly task momentum for the last 8 weeks. */
export const TASK_MOMENTUM: MomentumPoint[] = [
  { week: 'Oct 13', completed: 18, inProgress: 22, created: 26 },
  { week: 'Oct 20', completed: 24, inProgress: 25, created: 29 },
  { week: 'Oct 27', completed: 21, inProgress: 28, created: 24 },
  { week: 'Nov 3', completed: 30, inProgress: 26, created: 31 },
  { week: 'Nov 10', completed: 34, inProgress: 24, created: 28 },
  { week: 'Nov 17', completed: 31, inProgress: 29, created: 35 },
  { week: 'Nov 24', completed: 39, inProgress: 27, created: 33 },
  { week: 'Dec 1', completed: 44, inProgress: 23, created: 36 },
];

export type ActivityType = 'task_completed' | 'project_update' | 'employee_joined' | 'comment' | 'approval';

export interface Activity {
  id: string;
  actor: string;
  description: string;
  target?: string;
  type: ActivityType;
  /** ISO timestamp */
  timestamp: string;
}

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

export const RECENT_ACTIVITY: Activity[] = [
  { id: 'act-1', actor: 'Omar Adel', type: 'task_completed', description: 'completed', target: 'Checkout flow redesign', timestamp: minutesAgo(12) },
  { id: 'act-2', actor: 'Nour Ibrahim', type: 'comment', description: 'commented on', target: 'Orbit Mobile style guide', timestamp: minutesAgo(48) },
  { id: 'act-3', actor: 'Mariam Carter', type: 'approval', description: 'approved', target: 'API rate-limit rollout', timestamp: minutesAgo(95) },
  { id: 'act-4', actor: 'Ahmed Samir', type: 'project_update', description: 'moved to 72% progress', target: 'Orbit Mobile', timestamp: minutesAgo(180) },
  { id: 'act-5', actor: 'Mostafa Gamal', type: 'task_completed', description: 'completed', target: 'Q4 keyword audit', timestamp: minutesAgo(320) },
  { id: 'act-6', actor: 'Ali Mahmoud', type: 'employee_joined', description: 'joined the Operations team', timestamp: minutesAgo(60 * 26) },
  { id: 'act-7', actor: 'Laila Mansour', type: 'project_update', description: 'kicked off', target: 'Atlas Analytics', timestamp: minutesAgo(60 * 30) },
];
