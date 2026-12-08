import { Mail, Pencil, SearchX, Trash2 } from 'lucide-react';
import Avatar from '../../../components/ui/Avatar';
import type { Employee } from '../types';
import StatusBadge from './StatusBadge';

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

interface EmployeeTableProps {
  employees: Employee[];
  totalCount: number;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

/** Table on md+ screens, stacked cards on mobile. */
export default function EmployeeTable({ employees, totalCount, onEdit, onDelete }: EmployeeTableProps) {
  if (employees.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
          <SearchX className="size-6" />
        </span>
        <p className="font-semibold text-slate-900">
          {totalCount === 0 ? 'No employees yet' : 'No employees match your filters'}
        </p>
        <p className="text-sm text-slate-500">
          {totalCount === 0
            ? 'Add your first teammate to start building the directory.'
            : 'Try a different name, email, department or status.'}
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <th scope="col" className="px-6 py-3">Employee</th>
              <th scope="col" className="px-4 py-3">Job title</th>
              <th scope="col" className="px-4 py-3">Department</th>
              <th scope="col" className="px-4 py-3">Role</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3 text-right">Joined</th>
              <th scope="col" className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100" data-testid="employee-rows">
            {employees.map((e) => (
              <tr key={e.id} className="transition hover:bg-slate-50/70">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={e.name} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{e.name}</p>
                      <a href={`mailto:${e.email}`} className="truncate text-xs text-slate-500 hover:text-brand-600">
                        {e.email}
                      </a>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-slate-700">{e.jobTitle}</td>
                <td className="px-4 py-3.5">
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                    {e.department}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-slate-600">{e.role}</td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={e.status} />
                </td>
                <td className="px-4 py-3.5 text-right whitespace-nowrap text-slate-500">{formatDate(e.joinedAt)}</td>
                <td className="px-6 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(e)}
                      aria-label={`Edit ${e.name}`}
                      title={`Edit ${e.name}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-600"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(e)}
                      aria-label={`Delete ${e.name}`}
                      title={`Delete ${e.name}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {employees.map((e) => (
          <li key={e.id} className="flex gap-3 px-4 py-4">
            <Avatar name={e.name} />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{e.name}</p>
                  <p className="truncate text-sm text-slate-600">{e.jobTitle}</p>
                </div>
                <StatusBadge status={e.status} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">{e.department}</span>
                <span className="inline-flex items-center gap-1 truncate">
                  <Mail className="size-3" />
                  {e.email}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(e)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Pencil className="size-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(e)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="size-3.5" /> Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
