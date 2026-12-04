import { DEPARTMENTS, EMPLOYEE_STATUSES, ROLES, type NewEmployeeInput } from '../types';

export interface EmployeeFormValues {
  name: string;
  email: string;
  jobTitle: string;
  department: string;
  role: string;
  status: string;
  phone: string;
  joinedAt: string;
}

export type EmployeeFormErrors = Partial<Record<keyof EmployeeFormValues, string>>;

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const emptyEmployeeForm = (): EmployeeFormValues => ({
  name: '',
  email: '',
  jobTitle: '',
  department: '',
  role: 'Employee',
  status: 'Active',
  phone: '',
  joinedAt: todayISO(),
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;

/** Pure validation — returns a map of field → error message (empty when valid). */
export function validateEmployee(
  values: EmployeeFormValues,
  isEmailTaken: (email: string) => boolean,
): EmployeeFormErrors {
  const errors: EmployeeFormErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();

  if (!name) errors.name = 'Full name is required.';
  else if (name.length < 3) errors.name = 'Name must be at least 3 characters.';
  else if (!/^[\p{L}\s'.-]+$/u.test(name)) errors.name = 'Name can only contain letters, spaces and . \' -';

  if (!email) errors.email = 'Email address is required.';
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address (e.g. name@novalabs.co).';
  else if (isEmailTaken(email)) errors.email = 'An employee with this email already exists.';

  if (!values.jobTitle.trim()) errors.jobTitle = 'Job title is required.';
  if (!DEPARTMENTS.includes(values.department as never)) errors.department = 'Please select a department.';
  if (!ROLES.includes(values.role as never)) errors.role = 'Please select a role.';
  if (!EMPLOYEE_STATUSES.includes(values.status as never)) errors.status = 'Please select a status.';
  if (values.phone.trim() && !PHONE_RE.test(values.phone.trim())) errors.phone = 'Enter a valid phone number.';

  if (!values.joinedAt) errors.joinedAt = 'Start date is required.';

  return errors;
}

export const toEmployeeInput = (v: EmployeeFormValues): NewEmployeeInput => ({
  name: v.name,
  email: v.email,
  jobTitle: v.jobTitle,
  department: v.department as NewEmployeeInput['department'],
  role: v.role as NewEmployeeInput['role'],
  status: v.status as NewEmployeeInput['status'],
  phone: v.phone,
  joinedAt: v.joinedAt,
});
