import { Search, X } from 'lucide-react';
import { DEPARTMENTS, EMPLOYEE_STATUSES, type Department, type EmployeeStatus } from '../types';

export interface EmployeeFilterState {
  query: string;
  department: Department | 'All';
  status: EmployeeStatus | 'All';
}

export const DEFAULT_FILTERS: EmployeeFilterState = { query: '', department: 'All', status: 'All' };

interface EmployeeFiltersProps {
  value: EmployeeFilterState;
  onChange: (next: EmployeeFilterState) => void;
}

export default function EmployeeFilters({ value, onChange }: EmployeeFiltersProps) {
  const isFiltered = value.query !== '' || value.department !== 'All' || value.status !== 'All';

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={value.query}
          onChange={(e) => onChange({ ...value, query: e.target.value })}
          placeholder="Search by name or email…"
          aria-label="Search employees by name or email"
          className="ws-input pl-10"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:flex">
        <select
          aria-label="Filter by department"
          value={value.department}
          onChange={(e) => onChange({ ...value, department: e.target.value as EmployeeFilterState['department'] })}
          className="ws-input md:w-44"
        >
          <option value="All">All departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={value.status}
          onChange={(e) => onChange({ ...value, status: e.target.value as EmployeeFilterState['status'] })}
          className="ws-input md:w-40"
        >
          <option value="All">All statuses</option>
          {EMPLOYEE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {isFiltered && (
        <button type="button" onClick={() => onChange(DEFAULT_FILTERS)} className="ws-btn-ghost md:px-3">
          <X className="size-4" /> Clear
        </button>
      )}
    </div>
  );
}
