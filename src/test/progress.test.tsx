 import { describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { INITIAL_PROJECTS } from '../data/projects.js';
import { saveTasks, loadProjects } from '../data/tasks.js';
import { CHANGE_EVENT } from '../hooks/useLiveData.js';
import { clearUser, login } from '../utils/auth.js';
import { completionPercent, overallProjectProgress, projectProgress, REOPENED_PROGRESS } from '../utils/progress.js';

type P = { id: string; name: string; status: string; progress?: unknown };

// The Projects page persists to this exact key; tests write/read it the same way.
const KEY = 'worksphereProjects';
const setProjects = (list: unknown[]) => {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(CHANGE_EVENT));
};
const seedSum = INITIAL_PROJECTS.reduce((t, p) => t + p.progress, 0); // 430 across 7 projects

const bar = () => screen.getByRole('progressbar', { name: /project progress/i });
const pct = () => Number(bar().getAttribute('aria-valuenow'));
const fill = () => (bar().querySelector('.progress-fill') as HTMLElement).style.width;
/** number shown in the card heading must equal the bar's aria value and its width */
const expectCardMatches = (n: number) => {
  expect(pct()).toBe(n);
  expect(fill()).toBe(`${n}%`);
  expect(document.querySelector('.progress-card h2')?.textContent).toBe(`${n}%`);
};

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe('overallProjectProgress (formula)', () => {
  it('= round(sum of project progress / number of projects); 0 for none', () => {
    expect(overallProjectProgress([])).toBe(0);
    expect(overallProjectProgress(undefined)).toBe(0);
    expect(overallProjectProgress(null)).toBe(0);
    expect(overallProjectProgress(INITIAL_PROJECTS)).toBe(Math.round(seedSum / INITIAL_PROJECTS.length));
    expect(overallProjectProgress(INITIAL_PROJECTS)).toBe(61);
    expect(overallProjectProgress([{ progress: 100 }, { progress: 100 }])).toBe(100);
    expect(overallProjectProgress([{ progress: 50 }, { progress: 25 }])).toBe(38); // 37.5 rounds up
  });

  it('is safe with missing / invalid values (falls back to status, clamps to 0-100)', () => {
    expect(projectProgress({ status: 'Completed' })).toBe(100);
    expect(projectProgress({ status: 'Active' })).toBe(0);
    expect(projectProgress({ progress: 'abc', status: 'Completed' })).toBe(100);
    expect(projectProgress({ progress: 250 })).toBe(100);
    expect(projectProgress({ progress: -5 })).toBe(0);
    expect(overallProjectProgress([null, 'x', { progress: 40 }])).toBe(40);
  });
});

describe('Login "Project Progress" card uses the real projects data', () => {
  it('initial value comes from the seeded projects and is NOT 0% (and not tasks-based)', () => {
    renderAt('/login');
    expectCardMatches(61);
    expect(pct()).toBe(overallProjectProgress(loadProjects()));
  });

  it('ignores tasks completely', () => {
    saveTasks(Array.from({ length: 10 }, (_, i) => ({ id: `t${i}`, title: 'x', status: 'done' })));
    renderAt('/login');
    expectCardMatches(61);
  });

  it('no projects -> 0%', () => {
    setProjects([]);
    renderAt('/login');
    expectCardMatches(0);
  });

  it('updates live: add, delete, progress change, status change, all completed', () => {
    const base: P[] = INITIAL_PROJECTS.map((p) => ({ ...p }));
    renderAt('/login');
    expectCardMatches(61);

    act(() => setProjects([{ id: 'new', name: 'New', status: 'Active', progress: 0 }, ...base])); // 430/8
    expectCardMatches(54);

    act(() => setProjects(base.filter((p) => p.id !== 'p6'))); // delete p6 (10): 420/6
    expectCardMatches(70);

    act(() => setProjects(base.map((p) => (p.id === 'p2' ? { ...p, progress: 90 } : p)))); // 478/7
    expectCardMatches(68);

    act(() => setProjects(base.map((p) => (p.id === 'p1' ? { ...p, status: 'Completed', progress: 100 } : p)))); // 462/7
    expectCardMatches(66);

    act(() => setProjects(base.map((p) => ({ ...p, status: 'Completed', progress: 100 }))));
    expectCardMatches(100);
  });

  it('is still correct after a refresh (re-mount from localStorage)', () => {
    setProjects(INITIAL_PROJECTS.map((p) => ({ ...p, progress: 80 })));
    const first = renderAt('/login');
    expectCardMatches(80);
    first.unmount();
    renderAt('/login');
    expectCardMatches(80);
  });
});

describe('Changes made on the real Projects page reach the Login card', () => {
  it('create, progress slider, Completed, back to Active', async () => {
    const user = userEvent.setup();
    const readLoginCard = () => {
      clearUser();
      const v = renderAt('/login');
      const n = pct();
      expectCardMatches(n);
      v.unmount();
      login('amira@novalab.com', 'Admin@Amira1', 'Admin');
      return n;
    };

    login('amira@novalab.com', 'Admin@Amira1', 'Admin');
    renderAt('/projects');

    // create a project through the real form (progress starts at 0): 430/8 -> 54
    await user.click(screen.getByRole('button', { name: /create project/i }));
    const modal = document.querySelector('.modal') as HTMLElement;
    await user.type(modal.querySelector('input[type=text]')!, 'Progress Test');
    await user.type(modal.querySelector('textarea')!, 'Created from a test');
    await user.type(modal.querySelectorAll('input[type=text]')[1]!, 'Engineering');
    const date = modal.querySelector('input[type=date]');
    if (date) fireEvent.change(date, { target: { value: '2027-05-01' } });
    await user.click(within(modal).getByRole('button', { name: /^create project$/i }));
    expect(loadProjects()).toHaveLength(8);
    expect(readLoginCard()).toBe(54);
  });

  it('slider + status buttons in the drawer change the overall progress', async () => {
    const user = userEvent.setup();
    login('amira@novalab.com', 'Admin@Amira1', 'Admin');
    renderAt('/projects');

    await user.click(screen.getByText('Customer Analytics Dashboard')); // p2: 42
    const drawer = document.querySelector('.drawer') as HTMLElement;
    const stored = () => overallProjectProgress(loadProjects());
    expect(stored()).toBe(61);

    // slider 42 -> 100 : (430 + 58)/7 = 69.7 -> 70
    fireEvent.change(drawer.querySelector('input[type=range]')!, { target: { value: '100' } });
    expect(stored()).toBe(70);

    // status Completed on p2 (already 100) keeps 70; remember earlier progress
    await user.click(within(drawer).getByRole('button', { name: 'Completed' }));
    expect(stored()).toBe(70);

    // Completed -> Active : progress is no longer 100, overall goes DOWN (restored to a lower value)
    await user.click(within(drawer).getByRole('button', { name: 'Active' }));
    const p2 = loadProjects().find((p: P) => p.id === 'p2');
    expect(p2.progress).toBeLessThan(100);
    expect(stored()).toBeLessThan(70);
  });

  it('Completed -> Active on a seeded completed project lowers the overall progress', async () => {
    const user = userEvent.setup();
    login('amira@novalab.com', 'Admin@Amira1', 'Admin');
    renderAt('/projects');
    await user.click(screen.getByText('Brand Refresh & Website')); // p3 seeded Completed 100
    const drawer = document.querySelector('.drawer') as HTMLElement;
    await user.click(within(drawer).getByRole('button', { name: 'Active' }));
    expect(loadProjects().find((p: P) => p.id === 'p3').progress).toBe(REOPENED_PROGRESS);
    // (430 - 100 + 90)/7 = 60
    expect(overallProjectProgress(loadProjects())).toBe(60);
    clearUser();
    renderAt('/login');
    expectCardMatches(60);
  });
});

describe('Admin Task Momentum still reports TASK completion (separate metric)', () => {
  it('task formula unchanged', () => {
    expect(completionPercent([{ status: 'done' }, { status: 'todo' }, { status: 'done' }])).toBe(67);
    expect(completionPercent([])).toBe(0);
  });
});
