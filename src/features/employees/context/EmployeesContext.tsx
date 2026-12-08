import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { COMPANY_EMAIL_DOMAIN, isValidDepartment, normalizeDepartment } from '../../../config/departments';
import { CHANGE_EVENT } from '../../../hooks/useLiveData';
import { recordActivity } from '../../admin-dashboard/data/activityStore';
import { SEED_EMPLOYEES } from '../data/seedEmployees';
import { EMPLOYEE_STATUSES, ROLES, type Employee, type NewEmployeeInput } from '../types';
import { validateCompanyEmail } from '../utils/validation';

/** localStorage key — namespaced so it won't clash with other modules' storage. */
export const EMPLOYEES_STORAGE_KEY = 'worksphere.employees.v1';

export type EmployeeMutationResult = { ok: true; employee: Employee } | { ok: false; error: string };
export type AddEmployeeResult = EmployeeMutationResult;

interface EmployeesContextValue {
  employees: Employee[];
  totalEmployees: number;
  addEmployee: (input: NewEmployeeInput) => EmployeeMutationResult;
  updateEmployee: (id: string, input: NewEmployeeInput) => EmployeeMutationResult;
  deleteEmployee: (id: string) => boolean;
  isEmailTaken: (email: string, excludeId?: string) => boolean;
  /** Restore the original seed employees (handy for demos/tests). */
  resetEmployees: () => void;
}

const EmployeesContext = createContext<EmployeesContextValue | null>(null);

const normalizeEmail = (email: string) => email.trim().toLowerCase();

function sanitizeStoredEmployee(raw: unknown): Employee | null {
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

  return {
    id: r.id,
    name,
    email,
    jobTitle: typeof r.jobTitle === 'string' && r.jobTitle.trim() ? r.jobTitle.trim() : 'Team Member',
    department,
    role,
    status,
    phone: typeof r.phone === 'string' && r.phone.trim() ? r.phone.trim() : undefined,
    joinedAt:
      typeof r.joinedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.joinedAt)
        ? r.joinedAt
        : new Date().toISOString().slice(0, 10),
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : undefined,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined,
  };
}

function loadEmployees(): Employee[] {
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

function persistEmployees(list: Employee[]) {
  try {
    localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    /* storage unavailable (private mode / quota) — keep working in memory */
  }
}

/** Single source of truth for employee data, shared by the dashboard and the Employees page. */
export function EmployeesProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(loadEmployees);

  // Sync when another tab modifies `worksphere.employees.v1`.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === EMPLOYEES_STORAGE_KEY) {
        setEmployees(loadEmployees());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const isEmailTaken = useCallback(
    (email: string, excludeId?: string) =>
      employees.some((e) => e.id !== excludeId && normalizeEmail(e.email) === normalizeEmail(email)),
    [employees],
  );

  const addEmployee = useCallback(
    (input: NewEmployeeInput): EmployeeMutationResult => {
      const emailErr = validateCompanyEmail(input.email);
      if (emailErr) return { ok: false, error: emailErr };
      if (!isValidDepartment(input.department)) {
        return { ok: false, error: 'Please select a valid department.' };
      }
      if (isEmailTaken(input.email)) {
        return { ok: false, error: 'An employee with this email already exists.' };
      }

      const now = new Date().toISOString();
      const employee: Employee = {
        ...input,
        name: input.name.trim(),
        email: normalizeEmail(input.email),
        jobTitle: input.jobTitle.trim(),
        phone: input.phone?.trim() || undefined,
        createdAt: now,
        id: `emp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      };

      const next = [employee, ...employees];
      setEmployees(next);
      persistEmployees(next);

      recordActivity({
        actor: employee.name,
        type: 'employee_added',
        description: `joined ${employee.department} as`,
        target: employee.jobTitle,
        timestamp: now,
      });

      return { ok: true, employee };
    },
    [employees, isEmailTaken],
  );

  const updateEmployee = useCallback(
    (id: string, input: NewEmployeeInput): EmployeeMutationResult => {
      const existing = employees.find((e) => e.id === id);
      if (!existing) return { ok: false, error: 'Employee not found.' };

      const emailErr = validateCompanyEmail(input.email);
      if (emailErr) return { ok: false, error: emailErr };
      if (!isValidDepartment(input.department)) {
        return { ok: false, error: 'Please select a valid department.' };
      }
      if (isEmailTaken(input.email, id)) {
        return { ok: false, error: 'An employee with this email already exists.' };
      }

      const now = new Date().toISOString();
      const updated: Employee = {
        ...existing,
        ...input,
        id,
        name: input.name.trim(),
        email: normalizeEmail(input.email),
        jobTitle: input.jobTitle.trim(),
        phone: input.phone?.trim() || undefined,
        updatedAt: now,
      };

      const next = employees.map((e) => (e.id === id ? updated : e));
      setEmployees(next);
      persistEmployees(next);

      recordActivity({
        actor: updated.name,
        type: 'employee_updated',
        description: `employee profile updated in`,
        target: updated.department,
        timestamp: now,
      });

      return { ok: true, employee: updated };
    },
    [employees, isEmailTaken],
  );

  const deleteEmployee = useCallback(
    (id: string): boolean => {
      const existing = employees.find((e) => e.id === id);
      if (!existing) return false;

      const next = employees.filter((e) => e.id !== id);
      setEmployees(next);
      persistEmployees(next);

      recordActivity({
        actor: existing.name,
        type: 'employee_removed',
        description: `was removed from`,
        target: existing.department,
      });

      return true;
    },
    [employees],
  );

  const resetEmployees = useCallback(() => {
    setEmployees(SEED_EMPLOYEES);
    persistEmployees(SEED_EMPLOYEES);
  }, []);

  const value = useMemo(
    () => ({
      employees,
      totalEmployees: employees.length,
      addEmployee,
      updateEmployee,
      deleteEmployee,
      isEmailTaken,
      resetEmployees,
    }),
    [employees, addEmployee, updateEmployee, deleteEmployee, isEmailTaken, resetEmployees],
  );

  return <EmployeesContext.Provider value={value}>{children}</EmployeesContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEmployees(): EmployeesContextValue {
  const ctx = useContext(EmployeesContext);
  if (!ctx) throw new Error('useEmployees must be used within <EmployeesProvider>');
  return ctx;
}
