import { COMPANY_EMAIL_DOMAIN, isValidDepartment } from '../../../config/departments';
import { EMPLOYEE_STATUSES, ROLES, type Employee, type NewEmployeeInput } from '../types';

export interface EmployeeFormValues {
  name: string;
  email: string;
  jobTitle: string;
  department: string;
  role: string;
  status: string;
  phone: string;
  joinedAt: string;
  /** Initial password (required when adding; optional reset when editing). */
  password: string;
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
  password: '',
});

export const employeeToFormValues = (employee: Employee): EmployeeFormValues => ({
  name: employee.name,
  email: employee.email,
  jobTitle: employee.jobTitle,
  department: employee.department,
  role: employee.role,
  status: employee.status,
  phone: employee.phone ?? '',
  joinedAt: employee.joinedAt,
  password: '', // never pre-filled: passwords are not shown or read back
});

/** Valid local part before @ (letters, digits, ., _, %, +, -; no leading/trailing/consecutive dots). */
const LOCAL_PART_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]*[a-zA-Z0-9])?$/;
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;

/**
 * Validates that an email uses the exact company domain `@novalab.com` (and NOT `@novalab.com.com`, Gmail, etc.).
 */
export function validateCompanyEmail(rawEmail: string): string | null {
  const email = rawEmail.trim();
  if (!email) return 'Email address is required.';
  if (/\s/.test(email)) return `Enter a valid company email (e.g. ahmed${COMPANY_EMAIL_DOMAIN}).`;

  const parts = email.split('@');
  if (parts.length !== 2) {
    return `Enter a valid company email (e.g. ahmed${COMPANY_EMAIL_DOMAIN}).`;
  }

  const [localPart, domainPart] = parts;
  if (!localPart || localPart.includes('..') || !LOCAL_PART_RE.test(localPart)) {
    return `Enter a valid company email (e.g. ahmed${COMPANY_EMAIL_DOMAIN}).`;
  }

  if (`@${domainPart.toLowerCase()}` !== COMPANY_EMAIL_DOMAIN) {
    return `Email must use the exact company domain ${COMPANY_EMAIL_DOMAIN} (e.g. ahmed${COMPANY_EMAIL_DOMAIN}).`;
  }

  return null;
}

export const MIN_PASSWORD_LENGTH = 6;

/** Returns an error message, or null. `required` = true when creating an account. */
export function validatePassword(password: string, required: boolean): string | null {
  if (!password) return required ? 'An initial password is required.' : null;
  if (!password.trim()) return 'Password cannot be only spaces.';
  if (password.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  return null;
}

/** Pure validation — returns a map of field → error message (empty when valid). */
export function validateEmployee(
  values: EmployeeFormValues,
  isEmailTaken: (email: string, excludeId?: string) => boolean,
  excludeId?: string,
): EmployeeFormErrors {
  const errors: EmployeeFormErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();

  if (!name) errors.name = 'Full name is required.';
  else if (name.length < 3) errors.name = 'Name must be at least 3 characters.';
  else if (!/^[\p{L}\s'.-]+$/u.test(name)) errors.name = "Name can only contain letters, spaces and . ' -";

  const emailError = validateCompanyEmail(email);
  if (emailError) errors.email = emailError;
  else if (isEmailTaken(email, excludeId)) errors.email = 'An employee with this email already exists.';

  if (!values.jobTitle.trim()) errors.jobTitle = 'Job title is required.';
  if (!isValidDepartment(values.department)) errors.department = 'Please select a valid department.';
  if (!ROLES.includes(values.role as never)) errors.role = 'Please select a role.';
  if (!EMPLOYEE_STATUSES.includes(values.status as never)) errors.status = 'Please select a status.';
  if (values.phone.trim() && !PHONE_RE.test(values.phone.trim())) errors.phone = 'Enter a valid phone number.';

  if (!values.joinedAt) errors.joinedAt = 'Joining date is required.';

  const passwordError = validatePassword(values.password, !excludeId);
  if (passwordError) errors.password = passwordError;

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
  password: v.password,
});
