/**
 * Centralized company configuration (departments and company email domain).
 * Every component, filter, dropdown, chart, and validator imports from here
 * so department names and company rules are never duplicated.
 */

export const COMPANY_EMAIL_DOMAIN = '@novalab.com';

export const COMPANY_DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Human Resources',
] as const;

export type Department = (typeof COMPANY_DEPARTMENTS)[number];

export const DEPARTMENT_COLORS: Record<Department, string> = {
  Engineering: 'bg-brand-500',
  Product: 'bg-sky-400',
  Design: 'bg-fuchsia-400',
  Marketing: 'bg-amber-400',
  'Human Resources': 'bg-emerald-400',
};

export function isValidDepartment(value: string): value is Department {
  return (COMPANY_DEPARTMENTS as readonly string[]).includes(value);
}

/** Maps any legacy/unknown stored department string safely onto an approved department. */
export function normalizeDepartment(value: unknown): Department {
  if (typeof value === 'string') {
    if (isValidDepartment(value)) return value;
    const lower = value.trim().toLowerCase();
    if (lower === 'people' || lower === 'hr') return 'Human Resources';
    if (lower === 'operations' || lower === 'ops') return 'Engineering';
  }
  return 'Engineering';
}
