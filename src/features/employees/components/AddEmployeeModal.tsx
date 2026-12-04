import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { UserPlus } from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import { useEmployees } from '../context/EmployeesContext';
import { DEPARTMENTS, EMPLOYEE_STATUSES, ROLES, type Employee } from '../types';
import {
  emptyEmployeeForm,
  toEmployeeInput,
  validateEmployee,
  type EmployeeFormErrors,
  type EmployeeFormValues,
} from '../utils/validation';

interface AddEmployeeModalProps {
  open: boolean;
  onClose: () => void;
  onAdded: (employee: Employee) => void;
}

function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="ws-label">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function AddEmployeeModal({ open, onClose, onAdded }: AddEmployeeModalProps) {
  const { addEmployee, isEmailTaken } = useEmployees();
  const [values, setValues] = useState<EmployeeFormValues>(emptyEmployeeForm);
  const [errors, setErrors] = useState<EmployeeFormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Reset the form every time the modal opens.
  useEffect(() => {
    if (open) {
      setValues(emptyEmployeeForm());
      setErrors({});
      setSubmitted(false);
    }
  }, [open]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const next = { ...values, [e.target.name]: e.target.value };
    setValues(next);
    // After the first submit attempt, re-validate live so messages clear as the user fixes them.
    if (submitted) setErrors(validateEmployee(next, isEmailTaken));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validateEmployee(values, isEmailTaken);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const result = addEmployee(toEmployeeInput(values));
    if (!result.ok) {
      setErrors({ email: result.error });
      return;
    }
    onAdded(result.employee);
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
      title="Add new employee"
      description="Invite a new teammate to Nova Labs. Fields marked * are required."
      footer={
        <>
          <button type="button" onClick={onClose} className="ws-btn-ghost">
            Cancel
          </button>
          <button type="submit" form="add-employee-form" className="ws-btn-primary">
            <UserPlus className="size-4" /> Add employee
          </button>
        </>
      }
    >
      <form id="add-employee-form" noValidate onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field id="emp-name" label="Full name" required error={errors.name}>
            <input {...inputProps('name')} placeholder="e.g. Mariam Carter" autoComplete="name" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field id="emp-email" label="Work email" required error={errors.email}>
            <input {...inputProps('email')} type="email" placeholder="name@novalabs.co" autoComplete="email" />
          </Field>
        </div>
        <Field id="emp-jobTitle" label="Job title" required error={errors.jobTitle}>
          <input {...inputProps('jobTitle')} placeholder="e.g. Product Designer" />
        </Field>
        <Field id="emp-department" label="Department" required error={errors.department}>
          <select {...inputProps('department')}>
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => (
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
        <Field id="emp-joinedAt" label="Start date" required error={errors.joinedAt}>
          <input {...inputProps('joinedAt')} type="date" />
        </Field>
      </form>
    </Modal>
  );
}
