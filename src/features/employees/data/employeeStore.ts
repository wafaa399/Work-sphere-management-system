import { COMPANY_EMAIL_DOMAIN, normalizeDepartment } from '../../../config/departments';
import { CHANGE_EVENT } from '../../../hooks/useLiveData';
import { EMPLOYEE_STATUSES, ROLES, type Employee } from '../types';
import { SEED_EMPLOYEES } from './seedEmployees';

/**
 * Single source of truth for employee storage. Used by BOTH the Admin
 * EmployeesContext (add / edit / delete) and the authentication utilities
 * (login + session validation), so there is only one employee database.
 */

/** localStorage key — namespaced so it won't clash with other modules' storage. */
export const EMPLOYEES_STORAGE_KEY = 'worksphere.employees.v1';

export const normalizeEmail = (email: string) => String(email ?? '').trim().toLowerCase();

const seedPasswordById = new Map(SEED_EMPLOYEES.map((e) => [e.id, e.password]));

export function sanitizeStoredEmployee(raw: unknown): Employee | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || typeof r.name !== 'string' || typeof r.email !== 'string') {
    return null;
  }

  const name = r.name.trim();
  let email = normalizeEmail(r.email);
  if (!name || !email) return null;

  // Gracefully migrate legacy `@novalabs.co` seed emails if present in older localStorage
  if (email.endsWith('@novalabs.co')) {
    email = `${email.slice(0, -'@novalabs.co'.length)}${COMPANY_EMAIL_DOMAIN}`;
  }

  const department = normalizeDepartment(r.department);
  const role =
    typeof r.role === 'string' && (ROLES as readonly string[]).includes(r.role)
      ? (r.role as Employee['role'])
      : 'Employee';
  const status =
    typeof r.status === 'string' && (EMPLOYEE_STATUSES as readonly string[]).includes(r.status)
      ? (r.status as Employee['status'])
      : 'Active';

  // Records saved before the auth update have no password: seed employees get their
  // documented demo password back; anything else stays without one (login disabled).
  const password =
    typeof r.password === 'string' && r.password.length > 0 ? r.password : seedPasswordById.get(r.id);

  return {
    id: r.id,
    name,
    email,
    jobTitle: typeof r.jobTitle === 'string' && r.jobTitle.trim() ? r.jobTitle.trim() : 'Team Member',
    department,
    role,
    status,
    phone: typeof r.phone === 'string' && r.phone.trim() ? r.phone.trim() : undefined,
    password,
    joinedAt:
      typeof r.joinedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.joinedAt)
        ? r.joinedAt
        : new Date().toISOString().slice(0, 10),
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : undefined,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined,
  };
}

export function loadEmployees(): Employee[] {
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (raw === null) return SEED_EMPLOYEES;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_EMPLOYEES;
    // Preserve an intentional empty list `[]`, while filtering out corrupted entries.
    const valid = parsed.map(sanitizeStoredEmployee).filter((e): e is Employee => e !== null);
    if (parsed.length > 0 && valid.length === 0) return SEED_EMPLOYEES;
    return valid;
  } catch {
    return SEED_EMPLOYEES;
  }
}

export function persistEmployees(list: Employee[]) {
  try {
    localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    /* storage unavailable (private mode / quota) — keep working in memory */
  }
}

export function findEmployeeByEmail(email: string): Employee | null {
  const key = normalizeEmail(email);
  return loadEmployees().find((e) => normalizeEmail(e.email) === key) ?? null;
}

export function findEmployeeById(id: string): Employee | null {
  return loadEmployees().find((e) => e.id === id) ?? null;
}
