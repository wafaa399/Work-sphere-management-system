import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { TASK_MOMENTUM, type MomentumPoint } from '../data/dashboardData';

type SeriesKey = keyof Omit<MomentumPoint, 'week'>;

const SERIES: { key: SeriesKey; label: string; color: string }[] = [
  { key: 'completed', label: 'Completed', color: '#6a4cf0' },
  { key: 'inProgress', label: 'In progress', color: '#38bdf8' },
  { key: 'created', label: 'Created', color: '#f0abfc' },
];

function MomentumTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-ink-900 px-3.5 py-2.5 text-xs text-white shadow-xl">
      <p className="mb-1.5 font-semibold">Week of {label}</p>
      {payload.map((p) => (
        <div key={p.dataKey as string} className="flex items-center justify-between gap-6 py-0.5">
          <span className="flex items-center gap-2 text-slate-300">
            <span className="size-2 rounded-full" style={{ background: p.color }} />
            {p.name}
          </span>
          <span className="font-semibold">{p.value} tasks</span>
        </div>
      ))}
    </div>
  );
}

/** Weekly task momentum (display only — task management lives in the Tasks Board module). */
export default function TaskMomentumChart() {
  const [hidden, setHidden] = useState<Set<SeriesKey>>(new Set());

  const { total, growth } = useMemo(() => {
    const last = TASK_MOMENTUM[TASK_MOMENTUM.length - 1].completed;
    const prev = TASK_MOMENTUM[TASK_MOMENTUM.length - 2].completed;
    return {
      total: TASK_MOMENTUM.reduce((sum, p) => sum + p.completed, 0),
      growth: Math.round(((last - prev) / prev) * 100),
    };
  }, []);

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
          <p className="mt-0.5 text-sm text-slate-500">Weekly task flow across all projects · last 8 weeks</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-2xl font-bold tracking-tight text-slate-900">{total}</p>
            <p className="text-xs text-slate-500">tasks completed</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <TrendingUp className="size-3.5" />+{growth}%
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Toggle chart series">
        {SERIES.map((s) => {
          const off = hidden.has(s.key);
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
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 min-h-72 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={TASK_MOMENTUM} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              {SERIES.map((s) => (
                <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke="#eef0f5" vertical={false} />
            <XAxis dataKey="week" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={8} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} allowDecimals={false} />
            <Tooltip content={<MomentumTooltip />} cursor={{ stroke: '#c4b5fd', strokeDasharray: '4 4' }} />
            {SERIES.map((s) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                strokeWidth={2.5}
                fill={`url(#grad-${s.key})`}
                hide={hidden.has(s.key)}
                activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
