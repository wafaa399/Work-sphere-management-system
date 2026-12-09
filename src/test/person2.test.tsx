import { beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { COMPANY_DEPARTMENTS } from '../config/departments';
import { INITIAL_PROJECTS } from '../data/projects.js';
import { saveTasks } from '../data/tasks.js';
import { EMPLOYEES_STORAGE_KEY } from '../features/employees/context/EmployeesContext';
import { validateCompanyEmail } from '../features/employees/utils/validation';
import { CHANGE_EVENT } from '../hooks/useLiveData.js';
import { saveUser } from '../utils/auth.js';

function signInAsAdmin() {
  saveUser({
    name: 'Amira Hassan',
    email: 'amira@novalab.com',
    role: 'Admin',
    memberId: null,
  });
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const rows = () => within(screen.getByTestId('employee-rows')).getAllByRole('row');

beforeEach(() => {
  signInAsAdmin();
});

describe('Company email validation (@novalab.com)', () => {
  it('accepts valid @novalab.com emails and rejects all other domains or invalid formats', () => {
    expect(validateCompanyEmail('ahmed@novalab.com')).toBeNull();
    expect(validateCompanyEmail('sara@novalab.com')).toBeNull();
    expect(validateCompanyEmail('mohamed@novalab.com')).toBeNull();
    expect(validateCompanyEmail('FIRST.LAST@novalab.com')).toBeNull();

    expect(validateCompanyEmail('ahmed@novalab.com.com')).toMatch(/@novalab.com/i);
    expect(validateCompanyEmail('ahmed@gmail.com')).toMatch(/@novalab.com/i);
    expect(validateCompanyEmail('sara@outlook.com')).toMatch(/@novalab.com/i);
    expect(validateCompanyEmail('mohamed@yahoo.com')).toMatch(/@novalab.com/i);
    expect(validateCompanyEmail('not-an-email')).toBeTruthy();
    expect(validateCompanyEmail('@novalab.com')).toBeTruthy();
    expect(validateCompanyEmail('a..b@novalab.com')).toBeTruthy();
    expect(validateCompanyEmail('')).toBe('Email address is required.');
  });
});

describe('Dynamic Admin Dashboard', () => {
  it('calculates Total Employees and Total Projects dynamically from actual data', () => {
    renderAt('/admin');
    expect(screen.getByTestId('stat-Total Employees')).toHaveTextContent('24');
    expect(screen.getByTestId('stat-Total Projects')).toHaveTextContent(String(INITIAL_PROJECTS.length));
    expect(screen.getByRole('heading', { name: 'Task Momentum' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Recent Activity' })).toBeInTheDocument();

    // Updating projects in localStorage updates Total Projects immediately via useLiveData
    act(() => {
      localStorage.setItem(
        'worksphereProjects',
        JSON.stringify([...INITIAL_PROJECTS, { id: 'p-new', name: 'New Project', status: 'Active', progress: 10 }]),
      );
      window.dispatchEvent(new Event(CHANGE_EVENT));
    });
    expect(screen.getByTestId('stat-Total Projects')).toHaveTextContent(String(INITIAL_PROJECTS.length + 1));
  });

  it('updates Task Momentum chart dynamically when tasks change and shows empty state when no tasks exist', () => {
    renderAt('/admin');
    // Seed has 3 tasks, 0 done -> 0/3 (0%)
    expect(screen.getByTestId('momentum-done-count')).toHaveTextContent('0/3');
    expect(screen.getByTestId('momentum-completion-rate')).toHaveTextContent('0%');

    // Mark 1 task done and add 1 done task -> 2/4 (50%)
    act(() => {
      saveTasks([
        { id: 't1', title: 'Task 1', projectId: 'p1', assigneeId: 'daniel', status: 'done' },
        { id: 't2', title: 'Task 2', projectId: 'p1', assigneeId: 'omar', status: 'in_progress' },
        { id: 't3', title: 'Task 3', projectId: 'p2', assigneeId: 'leo', status: 'todo' },
        { id: 't4', title: 'Task 4', projectId: 'p2', assigneeId: 'maya', status: 'done' },
      ]);
    });
    expect(screen.getByTestId('momentum-done-count')).toHaveTextContent('2/4');
    expect(screen.getByTestId('momentum-completion-rate')).toHaveTextContent('50%');

    // Clear all tasks -> meaningful empty state
    act(() => {
      saveTasks([]);
    });
    expect(screen.getByTestId('momentum-empty')).toBeInTheDocument();
    expect(screen.getByText(/no task data yet/i)).toBeInTheDocument();
  });

  it('handles corrupted localStorage data safely without crashing', () => {
    localStorage.setItem(EMPLOYEES_STORAGE_KEY, '{invalid-json');
    localStorage.setItem('worksphereTasks', 'not-json');
    localStorage.setItem('worksphereProjects', '12345');

    renderAt('/admin');
    expect(screen.getByTestId('stat-Total Employees')).toHaveTextContent('24');
    expect(screen.getByTestId('stat-Total Projects')).toHaveTextContent(String(INITIAL_PROJECTS.length));
  });
});

describe('Employees Management (CRUD, Departments, Validation, Persistence)', () => {
  it('exposes ONLY the five approved company departments in filters and add modal', async () => {
    const user = userEvent.setup();
    renderAt('/admin/employees');

    const deptFilter = screen.getByLabelText(/filter by department/i);
    const filterOptions = within(deptFilter)
      .getAllByRole('option')
      .map((o) => o.textContent);
    expect(filterOptions).toEqual(['All departments', ...COMPANY_DEPARTMENTS]);

    await user.click(screen.getByRole('button', { name: /add employee/i }));
    const dialog = screen.getByRole('dialog');
    const modalDept = within(dialog).getByLabelText(/department/i);
    const modalOptions = within(modalDept)
      .getAllByRole('option')
      .map((o) => o.textContent);
    expect(modalOptions).toEqual(['Select department', ...COMPANY_DEPARTMENTS]);
  });

  it('filters employees by department, status, name, and email', async () => {
    const user = userEvent.setup();
    renderAt('/admin/employees');
    expect(rows()).toHaveLength(24);

    await user.selectOptions(screen.getByLabelText(/filter by department/i), 'Human Resources');
    expect(rows()).toHaveLength(3);

    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'On leave');
    expect(rows()).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: /clear/i }));
    expect(rows()).toHaveLength(24);

    await user.type(screen.getByLabelText(/search employees/i), 'maya@novalab.com');
    expect(rows()).toHaveLength(1);
  });

  it('rejects non-@novalab.com emails and duplicate emails in the Add Employee form', async () => {
    const user = userEvent.setup();
    renderAt('/admin/employees');
    await user.click(screen.getByRole('button', { name: /add employee/i }));
    const dialog = screen.getByRole('dialog');

    await user.type(within(dialog).getByLabelText(/full name/i), 'Ahmed Ali');
    await user.type(within(dialog).getByLabelText(/company email/i), 'ahmed@gmail.com');
    await user.type(within(dialog).getByLabelText(/job title/i), 'Engineer');
    await user.selectOptions(within(dialog).getByLabelText(/department/i), 'Engineering');
    await user.click(within(dialog).getByRole('button', { name: /add employee/i }));

    expect(within(dialog).getByText(/exact company domain @novalab.com/i)).toBeInTheDocument();

    // Also reject @novalab.com.com
    const emailInput = within(dialog).getByLabelText(/company email/i);
    await user.clear(emailInput);
    await user.type(emailInput, 'ahmed@novalab.com.com');
    expect(within(dialog).getByText(/exact company domain @novalab.com/i)).toBeInTheDocument();

    // Reject duplicate email (case-insensitive)
    await user.clear(emailInput);
    await user.type(emailInput, 'MAYA@novalab.com');
    expect(within(dialog).getByText(/already exists/i)).toBeInTheDocument();
    expect(rows()).toHaveLength(24);
  });

  it('adds, edits, and deletes employees with live count updates, Recent Activity, and localStorage persistence', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/admin/employees');

    // 1. ADD employee
    await user.click(screen.getByRole('button', { name: /add employee/i }));
    let dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/full name/i), 'Ahmed Tarek');
    await user.type(within(dialog).getByLabelText(/company email/i), 'ahmed@novalab.com');
    await user.type(within(dialog).getByLabelText(/job title/i), 'Frontend Developer');
    await user.selectOptions(within(dialog).getByLabelText(/department/i), 'Engineering');
    await user.type(within(dialog).getByLabelText(/initial password/i), 'Welcome@123');
    await user.click(within(dialog).getByRole('button', { name: /add employee/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(rows()).toHaveLength(25);
    expect(screen.getByTestId('employee-total')).toHaveTextContent('25');

    // 2. EDIT employee (keeping same email should succeed; changing department/title updates immediately)
    await user.click(screen.getByRole('button', { name: 'Edit Ahmed Tarek' }));
    dialog = screen.getByRole('dialog');
    const titleInput = within(dialog).getByLabelText(/job title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Senior Frontend Developer');
    await user.selectOptions(within(dialog).getByLabelText(/department/i), 'Product');
    await user.click(within(dialog).getByRole('button', { name: /save changes/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(screen.getByTestId('employee-rows')).getByText('Senior Frontend Developer')).toBeInTheDocument();

    // 3. Persist across reload & verify Dashboard count + Recent Activity
    unmount();
    const dash = renderAt('/admin');
    expect(screen.getByTestId('stat-Total Employees')).toHaveTextContent('25');
    expect(screen.getByTestId('activity-list')).toHaveTextContent('Ahmed Tarek');
    dash.unmount();

    // 4. DELETE employee -> count decreases to 24 and persists
    const emp2 = renderAt('/admin/employees');
    await user.click(screen.getByRole('button', { name: 'Delete Ahmed Tarek' }));
    const confirmDialog = screen.getByRole('dialog');
    await user.click(within(confirmDialog).getByRole('button', { name: /remove employee/i }));

    expect(rows()).toHaveLength(24);
    expect(screen.getByTestId('employee-total')).toHaveTextContent('24');

    const stored = JSON.parse(localStorage.getItem(EMPLOYEES_STORAGE_KEY)!);
    expect(stored).toHaveLength(24);
    emp2.unmount();
  });
});
