import type { LucideIcon } from 'lucide-react';

type Tone = 'brand' | 'sky' | 'emerald' | 'amber';

const TONES: Record<Tone, string> = {
  brand: 'bg-brand-50 text-brand-600',
  sky: 'bg-sky-50 text-sky-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: Tone;
  hint?: string;
}

export default function StatCard({ label, value, icon: Icon, tone = 'brand', hint }: StatCardProps) {
  return (
    <div className="ws-card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`grid size-10 place-items-center rounded-xl ${TONES[tone]}`}>
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900" data-testid={`stat-${label}`}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
