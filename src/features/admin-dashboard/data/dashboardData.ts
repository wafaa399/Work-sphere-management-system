import { loadNotifications } from '../../../data/notifications.js';
import { loadActivities, type Activity, type ActivityType } from './activityStore';

export interface ProjectRecord {
  id: string;
  name: string;
  status: string;
  progress: number;
  leader?: string;
  members?: string[];
  deadline?: string;
}

export interface TaskRecord {
  id: string;
  title: string;
  projectId?: string;
  assigneeId?: string;
  priority?: string;
  deadline?: string;
  status: 'todo' | 'in_progress' | 'in_review' | 'done' | string;
  completedAt?: string;
}

export interface TaskMomentumDatum {
  name: string;
  fullName: string;
  todo: number;
  inProgress: number;
  inReview: number;
  done: number;
  total: number;
}

interface StoredNotification {
  id?: unknown;
  type?: unknown;
  title?: unknown;
  message?: unknown;
  createdAt?: unknown;
}

function mapNotificationType(type: string): ActivityType {
  if (type === 'approved') return 'task_completed';
  if (type === 'project') return 'project_updated';
  return 'task_updated';
}

function truncateLabel(text: string, max = 16): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/**
 * Derives per-project task momentum buckets directly from live tasks and projects.
 * Updates automatically whenever tasks are added, deleted, or change status.
 */
export function buildTaskMomentum(tasks: TaskRecord[], projects: ProjectRecord[]): TaskMomentumDatum[] {
  if (tasks.length === 0) return [];

  const projectNames = new Map(projects.map((p) => [p.id, p.name]));
  const buckets = new Map<string, TaskMomentumDatum>();

  for (const task of tasks) {
    const key = task.projectId || 'general';
    const fullName = projectNames.get(key) || 'General';
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        name: truncateLabel(fullName),
        fullName,
        todo: 0,
        inProgress: 0,
        inReview: 0,
        done: 0,
        total: 0,
      };
      buckets.set(key, bucket);
    }

    if (task.status === 'done') bucket.done += 1;
    else if (task.status === 'in_review') bucket.inReview += 1;
    else if (task.status === 'in_progress') bucket.inProgress += 1;
    else bucket.todo += 1;

    bucket.total += 1;
  }

  return Array.from(buckets.values());
}

/**
 * Builds the live Recent Activity feed from recorded workspace activities
 * (employee CRUD, project changes, task status updates) and recent system notifications.
 * Always sorted newest first.
 */
export function buildRecentActivities(): Activity[] {
  const recorded = loadActivities();
  // Stored notifications come from localStorage and may be missing fields (older/legacy data),
  // so every field is validated here instead of being trusted.
  const stored: unknown = loadNotifications();
  const notifications = (Array.isArray(stored) ? (stored as unknown[]) : [])
    .filter((n): n is StoredNotification => Boolean(n) && typeof n === 'object')
    .slice(0, 8)
    .map<Activity>((n, i) => ({
      id: `notif-${typeof n.id === 'string' || typeof n.id === 'number' ? n.id : i}`,
      actor: typeof n.title === 'string' && n.title.trim() ? n.title : 'Notification',
      type: mapNotificationType(typeof n.type === 'string' ? n.type : ''),
      description: typeof n.message === 'string' ? n.message : '',
      timestamp:
        typeof n.createdAt === 'string' && !Number.isNaN(new Date(n.createdAt).getTime())
          ? n.createdAt
          : new Date(0).toISOString(),
    }));

  return [...recorded, ...notifications].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}
