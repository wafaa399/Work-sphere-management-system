import { Briefcase, FolderKanban, Sparkles, UserCheck, Users } from 'lucide-react';
import StatCard from '../../../components/ui/StatCard';
import { COMPANY_DEPARTMENTS, DEPARTMENT_COLORS } from '../../../config/departments';
import type { Employee } from '../../employees/types';
import type { ProjectRecord } from '../data/dashboardData';

interface CompanyOverviewProps {
  employees: Employee[];
  projects: ProjectRecord[];
}

/** Company Overview — hero banner + statistic cards. All figures are derived dynamically from live data. */
export default function CompanyOverview({ employees, projects }: CompanyOverviewProps) {
  const totalEmployees = employees.length;
  const totalProjects = projects.length;
  const activeProjects = projects.filter((p) => p.status === 'Active').length;
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;

  const available = employees.filter((e) => e.status !== 'On leave').length;
  const onLeave = totalEmployees - available;
  const leaders = employees.filter((e) => e.role === 'Team Leader').length;

  const byDept = COMPANY_DEPARTMENTS.map((dept) => ({
    dept,
    count: employees.filter((e) => e.department === dept).length,
  }));
  const activeDeptCount = byDept.filter((d) => d.count > 0).length;

  return (
    <section aria-labelledby="overview-title" className="flex flex-col gap-4">
      {/* Hero banner — echoes the dark, violet-glow aesthetic of WorkSphere */}
      <div className="relative overflow-hidden rounded-3xl bg-ink-900 p-6 text-white sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-brand-600/40 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 left-1/3 size-96 rounded-full border border-white/5"
        />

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
                {totalEmployees} {totalEmployees === 1 ? 'employee' : 'employees'}
              </span>{' '}
              collaborating across{' '}
              <span className="font-semibold text-white" data-testid="hero-projects">
                {totalProjects} {totalProjects === 1 ? 'project' : 'projects'}
              </span>{' '}
              and {activeDeptCount} {activeDeptCount === 1 ? 'department' : 'departments'}.
            </p>
          </div>

          <div className="w-full max-w-md">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span>Team distribution</span>
              <span>
                {totalEmployees} {totalEmployees === 1 ? 'person' : 'people'}
              </span>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-white/10">
              {totalEmployees > 0 &&
                byDept
                  .filter((d) => d.count > 0)
                  .map(({ dept, count }) => (
                    <div
                      key={dept}
                      className={DEPARTMENT_COLORS[dept]}
                      style={{ width: `${(count / totalEmployees) * 100}%` }}
                      title={`${dept}: ${count}`}
                    />
                  ))}
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
              {byDept.map(({ dept, count }) => (
                <li key={dept} className="flex items-center gap-1.5 text-xs text-slate-300">
                  <span className={`size-2 shrink-0 rounded-full ${DEPARTMENT_COLORS[dept]}`} />
                  <span className="truncate">{dept}</span>
                  <span className="ml-auto text-slate-500">{count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Employees"
          value={totalEmployees}
          icon={Users}
          tone="brand"
          hint={`Across ${activeDeptCount} of ${COMPANY_DEPARTMENTS.length} departments`}
        />
        <StatCard
          label="Total Projects"
          value={totalProjects}
          icon={FolderKanban}
          tone="sky"
          hint={`${activeProjects} active · ${completedProjects} completed`}
        />
        <StatCard
          label="Available Today"
          value={available}
          icon={UserCheck}
          tone="emerald"
          hint={`${onLeave} on leave`}
        />
        <StatCard
          label="Team Leaders"
          value={leaders}
          icon={Briefcase}
          tone="amber"
          hint={`Leading ${activeDeptCount} ${activeDeptCount === 1 ? 'department' : 'departments'}`}
        />
      </div>
    </section>
  );
}
