import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Trash2, UserPlus, X } from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import PageHeader from '../../../components/ui/PageHeader';
import AddEmployeeModal from '../components/AddEmployeeModal';
import EmployeeFilters, { DEFAULT_FILTERS, type EmployeeFilterState } from '../components/EmployeeFilters';
import EmployeeTable from '../components/EmployeeTable';
import { useEmployees } from '../context/EmployeesContext';
import { EMPLOYEE_STATUSES, type Employee } from '../types';

export default function EmployeesPage() {
  const { employees, totalEmployees, deleteEmployee } = useEmployees();
  const [filters, setFilters] = useState<EmployeeFilterState>(DEFAULT_FILTERS);
  const [searchParams, setSearchParams] = useSearchParams();
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Support deep-linking from the dashboard ("/admin/employees?add=1").
  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setEditingEmployee(null);
      setFormOpen(true);
      searchParams.delete('add');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return employees.filter(
      (e) =>
        (!q || e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q)) &&
        (filters.department === 'All' || e.department === filters.department) &&
        (filters.status === 'All' || e.status === filters.status),
    );
  }, [employees, filters]);

  const statusCounts = useMemo(
    () => EMPLOYEE_STATUSES.map((s) => ({ status: s, count: employees.filter((e) => e.status === s).length })),
    [employees],
  );

  const openAddModal = useCallback(() => {
    setEditingEmployee(null);
    setFormOpen(true);
  }, []);

  const openEditModal = useCallback((emp: Employee) => {
    setEditingEmployee(emp);
    setFormOpen(true);
  }, []);

  const closeFormModal = useCallback(() => {
    setFormOpen(false);
    setEditingEmployee(null);
  }, []);

  const handleSaved = useCallback((emp: Employee, mode: 'add' | 'edit') => {
    if (mode === 'add') {
      setFilters(DEFAULT_FILTERS); // make sure the new hire is visible
      setToast(`${emp.name} was added to the team.`);
    } else {
      setToast(`${emp.name}'s profile was updated.`);
    }
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!deletingEmployee) return;
    const removedName = deletingEmployee.name;
    deleteEmployee(deletingEmployee.id);
    setDeletingEmployee(null);
    setToast(`${removedName} was removed from the team.`);
  }, [deletingEmployee, deleteEmployee]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col">
      <PageHeader
        eyebrow="People"
        title="Employees"
        description="Manage everyone at Nova Labs in one calm place."
        actions={
          <button type="button" className="ws-btn-primary" onClick={openAddModal}>
            <UserPlus className="size-4" /> Add employee
          </button>
        }
      />

      {/* Summary chips */}
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700">
          Total <span data-testid="employee-total">{totalEmployees}</span>
        </span>
        {statusCounts.map(({ status, count }) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilters((f) => ({ ...f, status: f.status === status ? 'All' : status }))}
            aria-pressed={filters.status === status}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
              filters.status === status
                ? 'border-brand-300 bg-white text-brand-700 ring-2 ring-brand-100'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            {status} · {count}
          </button>
        ))}
      </div>

      <section className="ws-card overflow-hidden" aria-label="Employee directory">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <EmployeeFilters value={filters} onChange={setFilters} />
        </div>
        <EmployeeTable
          employees={filtered}
          totalCount={totalEmployees}
          onEdit={openEditModal}
          onDelete={setDeletingEmployee}
        />
        <div className="border-t border-slate-100 px-6 py-3 text-xs text-slate-500" aria-live="polite">
          Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of {totalEmployees} employees
        </div>
      </section>

      <AddEmployeeModal
        open={formOpen}
        employee={editingEmployee}
        onClose={closeFormModal}
        onSaved={handleSaved}
      />

      <Modal
        open={Boolean(deletingEmployee)}
        onClose={() => setDeletingEmployee(null)}
        title="Remove employee"
        description={
          deletingEmployee
            ? `Are you sure you want to remove ${deletingEmployee.name} (${deletingEmployee.email}) from ${deletingEmployee.department}?`
            : undefined
        }
        footer={
          <>
            <button type="button" onClick={() => setDeletingEmployee(null)} className="ws-btn-ghost">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
              <Trash2 className="size-4" /> Remove employee
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          This will immediately update the employee count and record the change in Recent Activity.
        </p>
      </Modal>

      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-2xl bg-ink-900 px-4 py-3 text-sm text-white shadow-2xl sm:right-6 sm:bottom-6"
        >
          <CheckCircle2 className="size-5 text-emerald-400" />
          {toast}
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
