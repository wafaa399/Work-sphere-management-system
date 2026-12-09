import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import App from '../App.jsx';
import { ADMIN_ACCOUNTS } from '../config/adminAccounts.js';
import { EMPLOYEES_STORAGE_KEY, loadEmployees } from '../features/employees/data/employeeStore';
import { SEED_EMPLOYEES } from '../features/employees/data/seedEmployees';
import { clearUser, getUser, login } from '../utils/auth.js';

function Path() {
  return <div data-testid="path">{useLocation().pathname}</div>;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <Path />
    </MemoryRouter>,
  );
}

const path = () => screen.getByTestId('path').textContent;

type RoleName = 'Admin' | 'Team Leader' | 'Employee';

async function signInThroughForm(
  user: ReturnType<typeof userEvent.setup>,
  email: string,
  password: string,
  role: RoleName,
) {
  await user.click(screen.getByRole('button', { name: new RegExp(`^${role}`) }));
  await user.type(screen.getByLabelText(/email address/i), email);
  await user.type(screen.getByLabelText(/^password/i), password);
  await user.click(screen.getByRole('button', { name: /enter worksphere/i }));
}

async function addEmployeeViaAdminUI(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
  email: string,
  role: 'Employee' | 'Team Leader',
  password: string,
) {
  await user.click(screen.getByRole('button', { name: /add employee/i }));
  const dialog = screen.getByRole('dialog');
  await user.type(within(dialog).getByLabelText(/full name/i), name);
  await user.type(within(dialog).getByLabelText(/company email/i), email);
  await user.type(within(dialog).getByLabelText(/job title/i), 'Tester');
  await user.selectOptions(within(dialog).getByLabelText(/department/i), 'Engineering');
  await user.selectOptions(within(dialog).getByLabelText(/^role/i), role);
  await user.type(within(dialog).getByLabelText(/initial password/i), password);
  await user.click(within(dialog).getByRole('button', { name: /add employee/i }));
}

beforeEach(() => {
  localStorage.clear();
});

describe('Login page', () => {
  it('shows exactly three role cards (Admin, Team Leader, Employee) with icons, Employee preselected', () => {
    renderAt('/login');
    const cards = document.querySelectorAll('.role-card');
    expect(cards).toHaveLength(3);
    expect(Array.from(cards).map((c) => c.querySelector('strong')?.textContent)).toEqual(['Admin', 'Team Leader', 'Employee']);
    cards.forEach((c) => expect(c.querySelector('.role-icon svg')).not.toBeNull());
    expect(document.querySelector('.role-card.selected strong')?.textContent).toBe('Employee');
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /show/i })).toBeInTheDocument();
  });

  it('clicking a card highlights it', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await user.click(screen.getByRole('button', { name: /^Admin/ }));
    expect(document.querySelector('.role-card.selected strong')?.textContent).toBe('Admin');
    expect(document.querySelectorAll('.role-card.selected')).toHaveLength(1);
  });

  it('shows validation errors for bad email / empty password', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await user.type(screen.getByLabelText(/email address/i), 'not-an-email');
    await user.click(screen.getByRole('button', { name: /enter worksphere/i }));
    expect(screen.getByText(/valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/enter your password/i)).toBeInTheDocument();
    expect(path()).toBe('/login');
  });
});

describe('Admin accounts', () => {
  it('there are exactly 7 unique admin accounts, none in the employee database', () => {
    expect(ADMIN_ACCOUNTS).toHaveLength(7);
    expect(new Set(ADMIN_ACCOUNTS.map((a) => a.email)).size).toBe(7);
    expect(new Set(ADMIN_ACCOUNTS.map((a) => a.password)).size).toBe(7);
    const empEmails = loadEmployees().map((e) => e.email);
    ADMIN_ACCOUNTS.forEach((a) => expect(empEmails).not.toContain(a.email));
  });

  it.each(ADMIN_ACCOUNTS.map((a) => [a.email, a.password]))('%s can log in and lands on /admin', async (email, password) => {
    const user = userEvent.setup();
    renderAt('/login');
    await signInThroughForm(user, email, password, 'Admin');
    expect(path()).toBe('/admin');
    expect(getUser().role).toBe('Admin');
  });

  it('rejects unknown admin-style email and wrong admin password', async () => {
    expect(login('nobody.admin@novalab.com', 'Admin@Amira1').ok).toBe(false);
    const wrong = login('amira@novalab.com', 'wrong');
    expect(wrong.ok).toBe(false);
    expect(getUser()).toBeNull();
  });

  it('admin emails cannot be reused for an employee account', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await signInThroughForm(user, 'amira@novalab.com', 'Admin@Amira1', 'Admin');
    await user.click(await screen.findByRole('link', { name: /^employees$/i }));
    await user.click(await screen.findByRole('button', { name: /add employee/i }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/company email/i), 'amira@novalab.com');
    await user.click(within(dialog).getByRole('button', { name: /add employee/i }));
    expect(within(dialog).getAllByText(/already exists/i).length).toBeGreaterThan(0);
  });
});

describe('Employee login errors', () => {
  it('unknown email and wrong password are rejected', () => {
    expect(login('ghost@novalab.com', 'whatever1').ok).toBe(false);
    expect(login('omar@novalab.com', 'wrong-password').ok).toBe(false);
    expect(getUser()).toBeNull();
  });

  it('seed employees log in with their own documented password and role from stored data', () => {
    const maya = SEED_EMPLOYEES.find((e) => e.id === 'maya')!;
    const res = login(`  ${maya.email.toUpperCase()} `, maya.password!);
    expect(res.ok).toBe(true);
    expect(getUser().role).toBe('Team Leader');
    expect(new Set(SEED_EMPLOYEES.map((e) => e.password)).size).toBe(SEED_EMPLOYEES.length);
  });
});

describe('Employee lifecycle through the Admin UI', () => {
  it('add Employee + Team Leader, log in, change role, delete, route protection, refresh, sign out', async () => {
    const user = userEvent.setup();

    // Admin signs in and adds two accounts
    const first = renderAt('/login');
    await signInThroughForm(user, 'amira@novalab.com', 'Admin@Amira1', 'Admin');
    await user.click(await screen.findByRole('link', { name: /^employees$/i }));
    await addEmployeeViaAdminUI(user, 'Test Worker', 'worker@novalab.com', 'Employee', 'Worker@123');
    await addEmployeeViaAdminUI(user, 'Test Lead', 'lead@novalab.com', 'Team Leader', 'Lead@1234');

    // Passwords are saved with the account but never rendered
    const stored = loadEmployees();
    expect(stored.find((e) => e.email === 'worker@novalab.com')?.role).toBe('Employee');
    expect(stored.find((e) => e.email === 'lead@novalab.com')?.role).toBe('Team Leader');
    expect(document.body.textContent).not.toContain('Worker@123');
    first.unmount();
    clearUser();

    // New Employee logs in -> /employee ; cannot reach other dashboards
    let view = renderAt('/login');
    await signInThroughForm(user, 'worker@novalab.com', 'Worker@123', 'Employee');
    expect(path()).toBe('/employee');
    view.unmount();

    for (const url of ['/admin', '/admin/employees', '/leader']) {
      view = renderAt(url);
      expect(path()).toBe('/employee');
      view.unmount();
    }

    // Refresh keeps the session
    view = renderAt('/employee');
    expect(path()).toBe('/employee');
    view.unmount();

    // Role change Employee -> Team Leader (as stored by the admin edit) applies on next login
    const list = loadEmployees().map((e) => (e.email === 'worker@novalab.com' ? { ...e, role: 'Team Leader' } : e));
    localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(list));
    clearUser();
    view = renderAt('/login');
    await signInThroughForm(user, 'worker@novalab.com', 'Worker@123', 'Team Leader');
    expect(path()).toBe('/leader');
    view.unmount();

    // Team Leader created through the UI -> /leader, and is blocked from /employee and /admin
    clearUser();
    view = renderAt('/login');
    await signInThroughForm(user, 'lead@novalab.com', 'Lead@1234', 'Team Leader');
    expect(path()).toBe('/leader');
    view.unmount();
    for (const url of ['/employee', '/admin']) {
      view = renderAt(url);
      expect(path()).toBe('/leader');
      view.unmount();
    }

    // Delete the employee -> session invalid and login fails
    localStorage.setItem(
      EMPLOYEES_STORAGE_KEY,
      JSON.stringify(loadEmployees().filter((e) => e.email !== 'lead@novalab.com')),
    );
    expect(getUser()).toBeNull();
    view = renderAt('/leader');
    expect(path()).toBe('/login');
    expect(login('lead@novalab.com', 'Lead@1234').ok).toBe(false);
    view.unmount();

    // Signed-out visitors are sent to /login for every protected URL
    for (const url of ['/admin', '/leader', '/employee', '/projects', '/profile']) {
      view = renderAt(url);
      expect(path()).toBe('/login');
      view.unmount();
    }
  });

  it('tampering with the saved role in localStorage does not grant access', () => {
    login('omar@novalab.com', SEED_EMPLOYEES.find((e) => e.id === 'omar')!.password!);
    const session = JSON.parse(localStorage.getItem('worksphereUser')!);
    localStorage.setItem('worksphereUser', JSON.stringify({ ...session, role: 'Admin' }));
    expect(getUser().role).toBe('Employee');
    const view = renderAt('/admin');
    expect(path()).toBe('/employee');
    view.unmount();
  });

  it('corrupted session JSON is handled safely', () => {
    localStorage.setItem('worksphereUser', '{not json');
    expect(getUser()).toBeNull();
    const view = renderAt('/admin');
    expect(path()).toBe('/login');
    view.unmount();
  });

  it('Sign out clears the session and returns to /login', async () => {
    const user = userEvent.setup();
    renderAt('/login');
    await signInThroughForm(user, 'amira@novalab.com', 'Admin@Amira1', 'Admin');
    await user.click(await screen.findByRole('button', { name: /sign out/i }));
    expect(path()).toBe('/login');
    expect(localStorage.getItem('worksphereUser')).toBeNull();
  });
});

describe('Admin edit / delete through the real UI', () => {
  it('editing role keeps the password and applies at next login; deleting blocks login', async () => {
    const user = userEvent.setup();
    const omarPw = SEED_EMPLOYEES.find((e) => e.id === 'omar')!.password!;

    const first = renderAt('/login');
    await signInThroughForm(user, 'amira@novalab.com', 'Admin@Amira1', 'Admin');
    await user.click(await screen.findByRole('link', { name: /^employees$/i }));

    // Edit role Employee -> Team Leader (password field left blank)
    await user.click(screen.getByRole('button', { name: 'Edit Omar Haddad' }));
    let dialog = screen.getByRole('dialog');
    await user.selectOptions(within(dialog).getByLabelText(/^role/i), 'Team Leader');
    await user.click(within(dialog).getByRole('button', { name: /save changes/i }));
    expect(loadEmployees().find((e) => e.id === 'omar')).toMatchObject({ role: 'Team Leader', password: omarPw });

    // Delete Leo Martins via confirmation modal
    await user.click(screen.getByRole('button', { name: /delete leo martins/i }));
    dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /remove employee/i }));
    expect(loadEmployees().some((e) => e.id === 'leo')).toBe(false);
    first.unmount();
    clearUser();

    const view = renderAt('/login');
    await signInThroughForm(user, 'omar@novalab.com', omarPw, 'Team Leader');
    expect(path()).toBe('/leader');
    view.unmount();
    expect(login('leo@novalab.com', SEED_EMPLOYEES.find((e) => e.id === 'leo')!.password!).ok).toBe(false);
  });
});


describe('Selected role must match the stored account role', () => {
  const MISMATCH = 'The selected account type does not match your account.';
  const maya = SEED_EMPLOYEES.find((e) => e.id === 'maya')!; // Team Leader
  const omar = SEED_EMPLOYEES.find((e) => e.id === 'omar')!; // Employee

  const cases: [string, string, RoleName, string | null][] = [
    ['amira@novalab.com', 'Admin@Amira1', 'Admin', '/admin'],
    [maya.email, maya.password!, 'Team Leader', '/leader'],
    [omar.email, omar.password!, 'Employee', '/employee'],
    ['amira@novalab.com', 'Admin@Amira1', 'Employee', null],
    [omar.email, omar.password!, 'Admin', null],
    [maya.email, maya.password!, 'Employee', null],
    [omar.email, omar.password!, 'Team Leader', null],
    [maya.email, maya.password!, 'Admin', null],
    ['amira@novalab.com', 'Admin@Amira1', 'Team Leader', null],
  ];

  it.each(cases)('%s selecting %s -> %s', async (email, password, role, expected) => {
    const user = userEvent.setup();
    renderAt('/login');
    await signInThroughForm(user, email, password, role);
    if (expected) {
      expect(path()).toBe(expected);
    } else {
      expect(path()).toBe('/login');
      expect(screen.getByRole('alert')).toHaveTextContent(MISMATCH);
      expect(getUser()).toBeNull();
      expect(localStorage.getItem('worksphereUser')).toBeNull();
    }
  });

  it('the selected card never changes the stored role', () => {
    const before = JSON.stringify(loadEmployees());
    login(omar.email, omar.password!, 'Admin');
    login(omar.email, omar.password!, 'Team Leader');
    expect(JSON.stringify(loadEmployees())).toBe(before);
    login(omar.email, omar.password!, 'Employee');
    expect(getUser().role).toBe('Employee');
  });

  it('a wrong password with a wrong card still shows the password error, not the role error', () => {
    const r = login(omar.email, 'bad-password', 'Admin');
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/incorrect password/i);
  });

  it('a tampered session cannot gain a role even when the Admin card was "selected"', () => {
    login(omar.email, omar.password!, 'Employee');
    const sess = JSON.parse(localStorage.getItem('worksphereUser')!);
    localStorage.setItem('worksphereUser', JSON.stringify({ ...sess, role: 'Admin' }));
    const view = renderAt('/admin');
    expect(path()).toBe('/employee');
    view.unmount();
  });
});
