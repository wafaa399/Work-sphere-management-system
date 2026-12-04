import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SEED_EMPLOYEES } from '../data/seedEmployees';
import type { Employee, NewEmployeeInput } from '../types';

/** localStorage key — namespaced so it won't clash with other modules' storage. */
export const EMPLOYEES_STORAGE_KEY = 'worksphere.employees.v1';

export type AddEmployeeResult = { ok: true; employee: Employee } | { ok: false; error: string };

interface EmployeesContextValue {
  employees: Employee[];
  totalEmployees: number;
  addEmployee: (input: NewEmployeeInput) => AddEmployeeResult;
  isEmailTaken: (email: string) => boolean;
  /** Restore the original 24 seed employees (handy for demos/tests). */
  resetEmployees: () => void;
}

const EmployeesContext = createContext<EmployeesContextValue | null>(null);

function loadEmployees(): Employee[] {
  try {
    const raw = localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (!raw) return SEED_EMPLOYEES;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Employee[]) : SEED_EMPLOYEES;
  } catch {
    return SEED_EMPLOYEES;
  }
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** Single source of truth for employee data, shared by the dashboard and the Employees page. */
export function EmployeesProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(loadEmployees);

  useEffect(() => {
    try {
      localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(employees));
    } catch {
      /* storage unavailable (private mode / quota) — keep working in memory */
    }
  }, [employees]);

  const isEmailTaken = useCallback(
    (email: string) => employees.some((e) => normalizeEmail(e.email) === normalizeEmail(email)),
    [employees],
  );

  const addEmployee = useCallback(
    (input: NewEmployeeInput): AddEmployeeResult => {
      if (isEmailTaken(input.email)) {
        return { ok: false, error: 'An employee with this email already exists.' };
      }
      const employee: Employee = {
        ...input,
        name: input.name.trim(),
        email: normalizeEmail(input.email),
        jobTitle: input.jobTitle.trim(),
        phone: input.phone?.trim() || undefined,
        createdAt: new Date().toISOString(),
        id: `emp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      };
      setEmployees((prev) => [employee, ...prev]);
      return { ok: true, employee };
    },
    [isEmailTaken],
  );

  const resetEmployees = useCallback(() => setEmployees(SEED_EMPLOYEES), []);

  const value = useMemo(
    () => ({ employees, totalEmployees: employees.length, addEmployee, isEmailTaken, resetEmployees }),
    [employees, addEmployee, isEmailTaken, resetEmployees],
  );

  return <EmployeesContext.Provider value={value}>{children}</EmployeesContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEmployees(): EmployeesContextValue {
  const ctx = useContext(EmployeesContext);
  if (!ctx) throw new Error('useEmployees must be used within <EmployeesProvider>');
  return ctx;
}
