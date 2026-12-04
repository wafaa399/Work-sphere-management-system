import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { EMPLOYEES_STORAGE_KEY } from '../features/employees/context/EmployeesContext';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const rows = () => within(screen.getByTestId('employee-rows')).getAllByRole('row');

describe('Admin Dashboard', () => {
  it('shows company overview stats (24 employees, 4 projects), chart and recent activity', () => {
    renderAt('/admin');
    expect(screen.getByTestId('stat-Total Employees')).toHaveTextContent('24');
    expect(screen.getByTestId('stat-Total Projects')).toHaveTextContent('4');
    expect(screen.getByTestId('hero-employees')).toHaveTextContent('24 employees');
    expect(screen.getByRole('heading', { name: 'Task Momentum' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Recent Activity' })).toBeInTheDocument();
    expect(screen.getByText('Checkout flow redesign')).toBeInTheDocument();
  });

  it('chart series can be toggled', async () => {
    renderAt('/admin');
    const btn = screen.getByRole('button', { name: 'Completed' });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('Employees page', () => {
  it('lists all 24 employees', () => {
    renderAt('/admin/employees');
    expect(rows()).toHaveLength(24);
    expect(screen.getByTestId('employee-total')).toHaveTextContent('24');
  });

  it('searches by name and by email', async () => {
    const user = userEvent.setup();
    renderAt('/admin/employees');
    const search = screen.getByLabelText(/search employees/i);
    await user.type(search, 'nour');
    expect(rows()).toHaveLength(1);
    await user.clear(search);
    await user.type(search, 'james.walker@');
    expect(rows()).toHaveLength(1);
    await user.clear(search);
    await user.type(search, 'zzzz');
    expect(screen.getByText(/no employees match/i)).toBeInTheDocument();
  });

  it('filters by department and status', async () => {
    const user = userEvent.setup();
    renderAt('/admin/employees');
    await user.selectOptions(screen.getByLabelText(/filter by department/i), 'Engineering');
    expect(rows()).toHaveLength(7);
    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'Remote');
    expect(rows()).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: /clear/i }));
    expect(rows()).toHaveLength(24);
  });

  it('validates required fields and rejects duplicate emails', async () => {
    const user = userEvent.setup();
    renderAt('/admin/employees');
    await user.click(screen.getByRole('button', { name: /add employee/i }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /add employee/i }));
    expect(within(dialog).getByText('Full name is required.')).toBeInTheDocument();
    expect(within(dialog).getByText('Email address is required.')).toBeInTheDocument();
    expect(within(dialog).getByText('Job title is required.')).toBeInTheDocument();
    expect(within(dialog).getByText('Please select a department.')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText(/work email/i), 'not-an-email');
    expect(within(dialog).getByText(/enter a valid email/i)).toBeInTheDocument();
    await user.clear(within(dialog).getByLabelText(/work email/i));
    await user.type(within(dialog).getByLabelText(/work email/i), 'OMAR.ADEL@novalabs.co');
    expect(within(dialog).getByText(/already exists/i)).toBeInTheDocument();
    expect(rows()).toHaveLength(24);
  });

  it('cancel and Escape close the modal without adding', async () => {
    const user = userEvent.setup();
    renderAt('/admin/employees');
    await user.click(screen.getByRole('button', { name: /add employee/i }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /add employee/i }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(rows()).toHaveLength(24);
  });

  it('adds an employee, updates counts, persists to localStorage and shows on dashboard', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/admin/employees');
    await user.click(screen.getByRole('button', { name: /add employee/i }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/full name/i), 'Test Person');
    await user.type(within(dialog).getByLabelText(/work email/i), 'test.person@novalabs.co');
    await user.type(within(dialog).getByLabelText(/job title/i), 'Data Analyst');
    await user.selectOptions(within(dialog).getByLabelText(/department/i), 'Product');
    await user.click(within(dialog).getByRole('button', { name: /add employee/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(rows()).toHaveLength(25);
    expect(screen.getByTestId('employee-total')).toHaveTextContent('25');
    expect(screen.getByRole('status')).toHaveTextContent('Test Person was added');

    const stored = JSON.parse(localStorage.getItem(EMPLOYEES_STORAGE_KEY)!);
    expect(stored).toHaveLength(25);
    expect(stored[0].email).toBe('test.person@novalabs.co');

    // Remount (simulates page reload) — data comes back from localStorage.
    unmount();
    renderAt('/admin');
    expect(screen.getByTestId('stat-Total Employees')).toHaveTextContent('25');
    expect(screen.getByText(/joined the Product team/)).toBeInTheDocument();
  });

  it('opens the modal via ?add=1 deep link from the dashboard', () => {
    renderAt('/admin/employees?add=1');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
