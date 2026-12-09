import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Save, UserPlus } from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import { COMPANY_DEPARTMENTS, COMPANY_EMAIL_DOMAIN } from '../../../config/departments';
import { useEmployees } from '../context/EmployeesContext';
import { EMPLOYEE_STATUSES, ROLES, type Employee } from '../types';
import {
  employeeToFormValues,
  emptyEmployeeForm,
  toEmployeeInput,
  validateEmployee,
  type EmployeeFormErrors,
  type EmployeeFormValues,
} from '../utils/validation';

interface AddEmployeeModalProps {
  open: boolean;
  /** When provided, the modal edits this employee instead of creating a new one. */
  employee?: Employee | null;
  onClose: () => void;
  onSaved: (employee: Employee, mode: 'add' | 'edit') => void;
}

function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="ws-label">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
}

export default function AddEmployeeModal({ open, employee = null, onClose, onSaved }: AddEmployeeModalProps) {
  const { addEmployee, updateEmployee, isEmailTaken } = useEmployees();
  const isEditing = Boolean(employee);

  const [values, setValues] = useState<EmployeeFormValues>(emptyEmployeeForm);
  const [errors, setErrors] = useState<EmployeeFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Reset/populate the form every time the modal opens or target employee changes.
  useEffect(() => {
    if (open) {
      setValues(employee ? employeeToFormValues(employee) : emptyEmployeeForm());
      setErrors({});
      setSubmitted(false);
    }
  }, [open, employee]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const next = { ...values, [e.target.name]: e.target.value };
    setValues(next);
    if (submitted) setErrors(validateEmployee(next, isEmailTaken, employee?.id));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validateEmployee(values, isEmailTaken, employee?.id);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const input = toEmployeeInput(values);
    const result = employee ? updateEmployee(employee.id, input) : addEmployee(input);
    if (!result.ok) {
      setErrors({ email: result.error });
      return;
    }

    onSaved(result.employee, isEditing ? 'edit' : 'add');
    onClose();
  };

  const inputProps = (name: keyof EmployeeFormValues) => ({
    id: `emp-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `emp-${name}-error` : undefined,
    className: `ws-input ${errors[name] ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100' : ''}`,
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit employee' : 'Add new employee'}
      description={
        isEditing
          ? 'Update teammate details. Changes sync immediately across WorkSphere.'
          : 'Add a new teammate to Nova Labs. Fields marked * are required.'
      }
      footer={
        <>
          <button type="button" onClick={onClose} className="ws-btn-ghost">
            Cancel
          </button>
          <button type="submit" form="employee-form" className="ws-btn-primary">
            {isEditing ? (
              <>
                <Save className="size-4" /> Save changes
              </>
            ) : (
              <>
                <UserPlus className="size-4" /> Add employee
              </>
            )}
          </button>
        </>
      }
    >
      <form id="employee-form" noValidate onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field id="emp-name" label="Full name" required error={errors.name}>
            <input {...inputProps('name')} placeholder="e.g. Ahmed Hassan" autoComplete="name" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field
            id="emp-email"
            label="Company email"
            required
            hint={`Must use the exact company domain ${COMPANY_EMAIL_DOMAIN} (e.g. ahmed${COMPANY_EMAIL_DOMAIN})`}
            error={errors.email}
          >
            <input
              {...inputProps('email')}
              type="email"
              placeholder={`ahmed${COMPANY_EMAIL_DOMAIN}`}
              autoComplete="email"
            />
          </Field>
        </div>
        <Field id="emp-jobTitle" label="Job title" required error={errors.jobTitle}>
          <input {...inputProps('jobTitle')} placeholder="e.g. Product Designer" />
        </Field>
        <Field id="emp-department" label="Department" required error={errors.department}>
          <select {...inputProps('department')}>
            <option value="">Select department</option>
            {COMPANY_DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </Field>
        <Field id="emp-role" label="Role" required error={errors.role}>
          <select {...inputProps('role')}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>
        <Field id="emp-status" label="Status" required error={errors.status}>
          <select {...inputProps('status')}>
            {EMPLOYEE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field id="emp-phone" label="Phone" error={errors.phone}>
          <input {...inputProps('phone')} type="tel" placeholder="+20 100 000 0000" autoComplete="tel" />
        </Field>
        <Field id="emp-joinedAt" label="Joining date" required error={errors.joinedAt}>
          <input {...inputProps('joinedAt')} type="date" />
        </Field>
        <div className="sm:col-span-2">
          <Field
            id="emp-password"
            label={isEditing ? 'Reset password' : 'Initial password'}
            required={!isEditing}
            hint={
              isEditing
                ? 'Leave blank to keep the current password.'
                : 'The employee signs in with their company email and this password (min. 6 characters).'
            }
            error={errors.password}
          >
            <input
              {...inputProps('password')}
              type="password"
              placeholder={isEditing ? 'Leave blank to keep current' : 'Set an initial password'}
              autoComplete="new-password"
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
