import { CheckCircle2, FolderKanban, MessageSquare, ShieldCheck, UserPlus, type LucideIcon } from 'lucide-react';
import Avatar from '../../../components/ui/Avatar';
import type { Activity, ActivityType } from '../data/dashboardData';

const TYPE_META: Record<ActivityType, { icon: LucideIcon; className: string; label: string }> = {
  task_completed: { icon: CheckCircle2, className: 'bg-emerald-50 text-emerald-600', label: 'Task' },
  project_update: { icon: FolderKanban, className: 'bg-brand-50 text-brand-600', label: 'Project' },
  employee_joined: { icon: UserPlus, className: 'bg-sky-50 text-sky-600', label: 'People' },
  comment: { icon: MessageSquare, className: 'bg-amber-50 text-amber-600', label: 'Comment' },
  approval: { icon: ShieldCheck, className: 'bg-fuchsia-50 text-fuchsia-600', label: 'Approval' },
};

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const diffMin = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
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
          <p className="mt-0.5 text-sm text-slate-500">What's happening across Nova Labs</p>
        </div>
        <span className="relative flex size-2.5" aria-label="Live">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
        </span>
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">No recent activity yet.</p>
      ) : (
        <ol className="relative flex flex-col">
          {items.map((a, i) => {
            const meta = TYPE_META[a.type];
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
