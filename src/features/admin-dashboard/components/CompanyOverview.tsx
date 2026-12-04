import { Briefcase, FolderKanban, Sparkles, UserCheck, Users } from 'lucide-react';
import StatCard from '../../../components/ui/StatCard';
import type { Department, Employee } from '../../employees/types';
import { DEPARTMENTS } from '../../employees/types';

const DEPT_COLORS: Record<Department, string> = {
  Engineering: 'bg-brand-500',
  Design: 'bg-fuchsia-400',
  Product: 'bg-sky-400',
  Marketing: 'bg-amber-400',
  Operations: 'bg-emerald-400',
  People: 'bg-rose-400',
};

interface CompanyOverviewProps {
  employees: Employee[];
  totalProjects: number;
}

/** Company Overview — hero banner + statistic cards. Employee figures are live from the shared store. */
export default function CompanyOverview({ employees, totalProjects }: CompanyOverviewProps) {
  const total = employees.length;
  const available = employees.filter((e) => e.status !== 'On leave').length;
  const leaders = employees.filter((e) => e.role === 'Team Leader').length;
  const byDept = DEPARTMENTS.map((d) => ({ dept: d, count: employees.filter((e) => e.department === d).length })).filter(
    (d) => d.count > 0,
  );

  return (
    <section aria-labelledby="overview-title" className="flex flex-col gap-4">
      {/* Hero banner — echoes the dark, violet-glow aesthetic of the WorkSphere login screen */}
      <div className="relative overflow-hidden rounded-3xl bg-ink-900 p-6 text-white sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-brand-600/40 blur-3xl"
        />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/3 size-96 rounded-full border border-white/5" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200">
              <Sparkles className="size-3.5 text-brand-300" /> Company overview
            </span>
            <h2 id="overview-title" className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              Nova Labs is{' '}
              <span className="bg-linear-to-r from-brand-300 to-fuchsia-300 bg-clip-text text-transparent">
                in sync.
              </span>
            </h2>
            <p className="mt-2 max-w-lg text-sm text-slate-400 sm:text-base">
              <span className="font-semibold text-white" data-testid="hero-employees">
                {total} employees
              </span>{' '}
              collaborating across{' '}
              <span className="font-semibold text-white">{totalProjects} projects</span> and {byDept.length}{' '}
              departments.
            </p>
          </div>

          <div className="w-full max-w-sm">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span>Team distribution</span>
              <span>{total} people</span>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-white/10">
              {byDept.map(({ dept, count }) => (
                <div
                  key={dept}
                  className={DEPT_COLORS[dept]}
                  style={{ width: `${(count / Math.max(total, 1)) * 100}%` }}
                  title={`${dept}: ${count}`}
                />
              ))}
            </div>
            <ul className="mt-3 grid grid-cols-3 gap-x-3 gap-y-1.5">
              {byDept.map(({ dept, count }) => (
                <li key={dept} className="flex items-center gap-1.5 text-xs text-slate-300">
                  <span className={`size-2 rounded-full ${DEPT_COLORS[dept]}`} />
                  <span className="truncate">{dept}</span>
                  <span className="ml-auto text-slate-500">{count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Employees" value={total} icon={Users} tone="brand" hint="Across all departments" />
        <StatCard label="Total Projects" value={totalProjects} icon={FolderKanban} tone="sky" hint="Currently running" />
        <StatCard
          label="Available Today"
          value={available}
          icon={UserCheck}
          tone="emerald"
          hint={`${total - available} on leave`}
        />
        <StatCard
          label="Team Leaders"
          value={leaders}
          icon={Briefcase}
          tone="amber"
          hint={`Leading ${byDept.length} departments`}
        />
      </div>
    </section>
  );
}
