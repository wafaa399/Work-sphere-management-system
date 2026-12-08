import {
  CheckCircle2,
  FolderKanban,
  FolderPlus,
  RefreshCw,
  UserCheck,
  UserMinus,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import Avatar from '../../../components/ui/Avatar';
import type { Activity, ActivityType } from '../data/activityStore';

const TYPE_META: Record<ActivityType, { icon: LucideIcon; className: string; label: string }> = {
  employee_added: { icon: UserPlus, className: 'bg-sky-50 text-sky-600', label: 'New employee' },
  employee_updated: { icon: UserCheck, className: 'bg-brand-50 text-brand-600', label: 'Employee updated' },
  employee_removed: { icon: UserMinus, className: 'bg-rose-50 text-rose-600', label: 'Employee removed' },
  project_added: { icon: FolderPlus, className: 'bg-emerald-50 text-emerald-600', label: 'New project' },
  project_updated: { icon: FolderKanban, className: 'bg-brand-50 text-brand-600', label: 'Project update' },
  task_updated: { icon: RefreshCw, className: 'bg-amber-50 text-amber-600', label: 'Task update' },
  task_completed: { icon: CheckCircle2, className: 'bg-emerald-50 text-emerald-600', label: 'Task completed' },
};

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';
  const diffMin = Math.max(0, Math.round((now - time) / 60_000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const hours = Math.round(diffMin / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

interface RecentActivityProps {
  activities: Activity[];
  limit?: number;
}

export default function RecentActivity({ activities, limit = 7 }: RecentActivityProps) {
  const items = activities.slice(0, limit);

  return (
    <section className="ws-card flex h-full flex-col p-5 sm:p-6" aria-labelledby="activity-title">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 id="activity-title" className="text-base font-bold text-slate-900">
            Recent Activity
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">Live updates across Nova Labs</p>
        </div>
        <span className="relative flex size-2.5" aria-label="Live">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
        </span>
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">No recent activity yet.</p>
      ) : (
        <ol className="relative flex flex-col" data-testid="activity-list">
          {items.map((a, i) => {
            const meta = TYPE_META[a.type] ?? TYPE_META.task_updated;
            const Icon = meta.icon;
            return (
              <li key={a.id} className="relative flex gap-3 pb-5 last:pb-0">
                {i < items.length - 1 && (
                  <span aria-hidden className="absolute top-11 bottom-1 left-5 w-px bg-slate-100" />
                )}
                <div className="relative">
                  <Avatar name={a.actor} />
                  <span
                    className={`absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full ring-2 ring-white ${meta.className}`}
                    title={meta.label}
                  >
                    <Icon className="size-3" />
                  </span>
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-sm leading-snug text-slate-600">
                    <span className="font-semibold text-slate-900">{a.actor}</span> {a.description}
                    {a.target && <span className="font-medium text-brand-700"> {a.target}</span>}
                  </p>
                  <time dateTime={a.timestamp} className="mt-0.5 block text-xs text-slate-400">
                    {formatRelativeTime(a.timestamp)}
                  </time>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
