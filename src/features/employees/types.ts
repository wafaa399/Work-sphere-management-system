import { COMPANY_DEPARTMENTS, type Department } from '../../config/departments';

export const DEPARTMENTS = COMPANY_DEPARTMENTS;
export type { Department };

export const EMPLOYEE_STATUSES = ['Active', 'Remote', 'On leave'] as const;
export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number];

export const ROLES = ['Employee', 'Team Leader'] as const;
export type EmployeeRole = (typeof ROLES)[number];

export interface Employee {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  department: Department;
  role: EmployeeRole;
  status: EmployeeStatus;
  phone?: string;
  /** DEMO ONLY: login password (plain text, frontend-only demo). Never rendered in the UI. */
  password?: string;
  /** ISO date (YYYY-MM-DD) */
  joinedAt: string;
  /** ISO timestamp — set when created through the Add Employee form. */
  createdAt?: string;
  /** ISO timestamp — set when updated through the Edit Employee form. */
  updatedAt?: string;
}

export type NewEmployeeInput = Omit<Employee, 'id' | 'createdAt' | 'updatedAt'>;
