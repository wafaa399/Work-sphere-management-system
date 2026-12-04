import type { EmployeeStatus } from '../types';

const STYLES: Record<EmployeeStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  Remote: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  'On leave': 'bg-amber-50 text-amber-700 ring-amber-600/20',
};

const DOTS: Record<EmployeeStatus, string> = {
  Active: 'bg-emerald-500',
  Remote: 'bg-sky-500',
  'On leave': 'bg-amber-500',
};

export default function StatusBadge({ status }: { status: EmployeeStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${STYLES[status]}`}
    >
      <span className={`size-1.5 rounded-full ${DOTS[status]}`} />
      {status}
    </span>
  );
}
