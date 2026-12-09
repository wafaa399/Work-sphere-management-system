import { completionPercent } from '../../../utils/progress';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ClipboardList, TrendingUp } from 'lucide-react';
import {
  buildTaskMomentum,
  type ProjectRecord,
  type TaskMomentumDatum,
  type TaskRecord,
} from '../data/dashboardData';

type SeriesKey = 'done' | 'inReview' | 'inProgress' | 'todo';

const SERIES: { key: SeriesKey; label: string; color: string }[] = [
  { key: 'done', label: 'Done', color: '#10b981' },
  { key: 'inReview', label: 'In Review', color: '#7456e0' },
  { key: 'inProgress', label: 'In Progress', color: '#38bdf8' },
  { key: 'todo', label: 'To Do', color: '#cbd5e1' },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    name?: string;
    value?: number;
    color?: string;
    payload?: TaskMomentumDatum;
  }>;
}

function MomentumTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const fullName = payload[0]?.payload?.fullName ?? '';
  const total = payload[0]?.payload?.total ?? 0;

  return (
    <div className="rounded-xl border border-white/10 bg-ink-900 px-3.5 py-2.5 text-xs text-white shadow-xl">
      <p className="mb-1.5 font-semibold">
        {fullName} · {total} {total === 1 ? 'task' : 'tasks'}
      </p>
      {payload.map((p) => (
        <div key={String(p.dataKey)} className="flex items-center justify-between gap-6 py-0.5">
          <span className="flex items-center gap-2 text-slate-300">
            <span className="size-2 rounded-full" style={{ background: p.color }} />
            {p.name}
          </span>
          <span className="font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

interface TaskMomentumChartProps {
  tasks: TaskRecord[];
  projects: ProjectRecord[];
}

/** Dynamic task momentum & progress chart driven directly by actual workspace tasks. */
export default function TaskMomentumChart({ tasks, projects }: TaskMomentumChartProps) {
  const [hidden, setHidden] = useState<Set<SeriesKey>>(new Set());

  const chartData = useMemo(() => buildTaskMomentum(tasks, projects), [tasks, projects]);

  const summary = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const inReview = tasks.filter((t) => t.status === 'in_review').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const completionRate = completionPercent(tasks); // shared formula (src/utils/progress.js)
    return { total, done, inReview, inProgress, todo, completionRate };
  }, [tasks]);

  const toggle = (key: SeriesKey) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <section className="ws-card flex h-full flex-col p-5 sm:p-6" aria-labelledby="momentum-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="momentum-title" className="text-base font-bold text-slate-900">
            Task Momentum
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Live task progress across projects · {summary.total} {summary.total === 1 ? 'task' : 'tasks'} total
          </p>
        </div>

        {summary.total > 0 && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-2xl font-bold tracking-tight text-slate-900" data-testid="momentum-done-count">
                {summary.done}/{summary.total}
              </p>
              <p className="text-xs text-slate-500">tasks completed</p>
            </div>
            <span
              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
              data-testid="momentum-completion-rate"
            >
              <TrendingUp className="size-3.5" />
              {summary.completionRate}%
            </span>
          </div>
        )}
      </div>

      {summary.total === 0 ? (
        <div
          className="mt-6 flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center"
          data-testid="momentum-empty"
        >
          <span className="grid size-12 place-items-center rounded-2xl bg-white text-slate-400 shadow-xs">
            <ClipboardList className="size-6" />
          </span>
          <p className="font-semibold text-slate-900">No task data yet</p>
          <p className="max-w-xs text-sm text-slate-500">
            Task momentum and completion progress will appear here automatically once tasks are added.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Toggle chart series">
            {SERIES.map((s) => {
              const off = hidden.has(s.key);
              const count = summary[s.key];
              return (
                <button
                  key={s.key}
                  type="button"
                  aria-pressed={!off}
                  onClick={() => toggle(s.key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition ${
                    off ? 'border-slate-200 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="size-2 rounded-full" style={{ background: off ? '#cbd5e1' : s.color }} />
                  {s.label} · {count}
                </button>
              );
            })}
          </div>

          <div className="mt-4 min-h-72 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barSize={36}>
                <CartesianGrid stroke="#eef0f5" vertical={false} />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  allowDecimals={false}
                />
                <Tooltip content={<MomentumTooltip />} cursor={{ fill: 'rgba(116, 86, 224, 0.06)' }} />
                {SERIES.map((s) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    name={s.label}
                    stackId="tasks"
                    fill={s.color}
                    hide={hidden.has(s.key)}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
