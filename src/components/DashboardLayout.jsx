import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Bell, Search } from 'lucide-react'
import { getUser, saveUser } from '../utils/auth'
import {
  homeRouteFor,
  initialsOf,
  prettyName,
  recipientIdFor,
} from '../utils/currentMember'
import { unreadCountFor } from '../data/notifications'
import useLiveData from '../hooks/useLiveData'
import '../styles/profile.css' // reuses the sidebar styles the team already wrote
import '../styles/dashboardLayout.css'


const ROLES = ['Admin', 'Team Leader', 'Employee']

function SidebarIcon({ type }) {
  const icons = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    employees: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    projects: (
      <>
        <path d="M3 7h7l2 2h9v10H3z" />
        <path d="M3 7V5h7l2 2" />
      </>
    ),
    tasks: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="m7 12 3 3 7-7" />
      </>
    ),
    notifications: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </>
    ),
  }

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[type]}
    </svg>
  )
}

/**
 * App-wide shell: dark sidebar + top bar around EVERY logged-in page.
 * Used as a layout route in App.jsx, so pages render inside <Outlet />.
 */
function DashboardLayout() {
  useLiveData()
  const navigate = useNavigate()
  const user = getUser()

  if (!user) return <Navigate to="/login" replace />

  const unread = unreadCountFor(recipientIdFor(user))
  const name = prettyName(user.name)
  const initials = initialsOf(user.name)

  const menuItems = [
    { to: homeRouteFor(user.role), label: 'Dashboard', icon: 'dashboard', end: true },
    ...(user.role === 'Admin'
      ? [{ to: '/admin/employees', label: 'Employees', icon: 'employees' }]
      : []),
    { to: '/projects', label: 'Projects', icon: 'projects' },
    { to: '/tasks', label: 'Tasks', icon: 'tasks' },
    { to: '/notifications', label: 'Notifications', icon: 'notifications', badge: unread },
    { to: '/profile', label: 'Profile', icon: 'profile' },
  ]

  // Handy for testing: jump between the 3 roles without logging out
  function handleRoleChange(e) {
    const role = e.target.value
    saveUser({ ...user, role })
    navigate(homeRouteFor(role))
  }

  return (
    <div className="profile-layout ws-shell">
      <aside className="profile-sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">W</div>
          <h2>WorkSphere</h2>
        </div>

        <div className="company-card">
          <div className="company-logo">N</div>
          <div>
            <h3>Nova Labs</h3>
            <p>Software company</p>
          </div>
          <span className="company-dots">•••</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-icon">
                <SidebarIcon type={item.icon} />
              </span>
              <span className="sidebar-text">{item.label}</span>
              {item.badge > 0 && (
                <span className="notification-badge">{item.badge}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-help">
          <div className="help-icon">✦</div>
          <h3>Need a hand?</h3>
          <p>Visit our quick start guide.</p>
          <span className="ws-guide-link">View guide ›</span>
        </div>

        <Link to="/profile" className="ws-usercard">
          <span className="ws-usercard-avatar">{initials || 'U'}</span>
          <span className="ws-usercard-info">
            <strong>{name}</strong>
            <small>{user.role}</small>
          </span>
          <span className="company-dots">•••</span>
        </Link>
      </aside>

      <div className="ws-main">
        <header className="ws-topbar">
          <label className="ws-search">
            <Search size={16} />
            <input type="text" placeholder="Search anything…" />
          </label>

          <div className="ws-topbar-right">
            <select
              className="ws-role-select"
              value={user.role}
              onChange={handleRoleChange}
              aria-label="Switch role"
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>

            <Link to="/notifications" className="ws-bell" aria-label="Notifications">
              <Bell size={18} />
              {unread > 0 && <span className="ws-bell-dot" />}
            </Link>

            <Link to="/profile" className="ws-top-avatar" aria-label="Profile">
              {initials || 'U'}
            </Link>
          </div>
        </header>

        <div className="ws-content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default DashboardLayout