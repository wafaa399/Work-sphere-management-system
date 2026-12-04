export const DEPARTMENTS = ['Engineering', 'Design', 'Product', 'Marketing', 'Operations', 'People'] as const;
export type Department = (typeof DEPARTMENTS)[number];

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
  /** ISO date (YYYY-MM-DD) */
  joinedAt: string;
  /** ISO timestamp — set only for employees created through the Add Employee form. */
  createdAt?: string;
}

export type NewEmployeeInput = Omit<Employee, 'id' | 'createdAt'>;
