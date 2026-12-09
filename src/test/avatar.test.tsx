import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import Avatar from '../components/ui/Avatar';
import { login } from '../utils/auth.js';

const BAD_NOTIFICATIONS = [
  { id: 'x1', recipientId: 'admin', type: 'project', message: 'no title', createdAt: new Date().toISOString(), read: false },
  { id: 'x2', recipientId: 'admin', type: 5, title: 42, message: null, createdAt: 'not-a-date' },
  null,
  'garbage',
];

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Avatar safety', () => {
  it('falls back to "User" for missing / invalid names and keeps normal initials', () => {
    const { container, rerender } = render(<Avatar name={undefined} />);
    expect(container.textContent).toBe('U');
    rerender(<Avatar name={null} />);
    expect(container.textContent).toBe('U');
    rerender(<Avatar name="   " />);
    expect(container.textContent).toBe('U');
    rerender(<Avatar name={42 as unknown as string} />);
    expect(container.textContent).toBe('U');
    rerender(<Avatar name="Maya Chen" />);
    expect(container.textContent).toBe('MC');
  });
});

describe('Dashboards survive malformed stored notifications', () => {
  it('Admin dashboard renders (was a blank page: "name is not iterable")', () => {
    localStorage.setItem('worksphereNotifications', JSON.stringify(BAD_NOTIFICATIONS));
    login('amira@novalab.com', 'Admin@Amira1');
    renderAt('/admin');
    expect(screen.getByRole('heading', { name: /recent activity/i })).toBeInTheDocument();
  });

  it('Admin dashboard also survives notifications that are not an array', () => {
    localStorage.setItem('worksphereNotifications', JSON.stringify({ oops: true }));
    login('amira@novalab.com', 'Admin@Amira1');
    renderAt('/admin');
    expect(screen.getByRole('heading', { name: /recent activity/i })).toBeInTheDocument();
  });

  it('Team Leader and Employee dashboards still render', () => {
    login('maya@novalab.com', 'Nova@Maya26');
    let view = renderAt('/leader');
    expect(document.body.textContent).toMatch(/maya/i);
    view.unmount();
    localStorage.clear();
    login('omar@novalab.com', 'Nova@Omar26');
    view = renderAt('/employee');
    expect(document.body.textContent).toMatch(/omar/i);
    view.unmount();
  });
});
