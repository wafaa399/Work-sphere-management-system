import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { isValidDepartment } from '../../../config/departments';
import { findAdminByEmail } from '../../../config/adminAccounts';
import { recordActivity } from '../../admin-dashboard/data/activityStore';
import {
  EMPLOYEES_STORAGE_KEY,
  loadEmployees,
  normalizeEmail,
  persistEmployees,
} from '../data/employeeStore';
import { SEED_EMPLOYEES } from '../data/seedEmployees';
import { type Employee, type NewEmployeeInput } from '../types';
import { validatePassword, validateCompanyEmail } from '../utils/validation';

// Storage lives in data/employeeStore.ts (shared with the login system); re-exported for compatibility.
// eslint-disable-next-line react-refresh/only-export-components
export { EMPLOYEES_STORAGE_KEY };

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
      findAdminByEmail(email) !== null ||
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
      const passwordErr = validatePassword(input.password ?? '', true);
      if (passwordErr) return { ok: false, error: passwordErr };

      const now = new Date().toISOString();
      const employee: Employee = {
        ...input,
        name: input.name.trim(),
        email: normalizeEmail(input.email),
        jobTitle: input.jobTitle.trim(),
        phone: input.phone?.trim() || undefined,
        password: input.password,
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

      // Blank password = keep the existing one; only a non-empty value changes it.
      const newPassword = input.password ?? '';
      if (newPassword) {
        const passwordErr = validatePassword(newPassword, false);
        if (passwordErr) return { ok: false, error: passwordErr };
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
        password: newPassword || existing.password,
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
