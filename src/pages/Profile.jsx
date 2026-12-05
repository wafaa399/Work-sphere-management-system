import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { getUser, saveUser, clearUser } from "../utils/auth";
import "../styles/profile.css";

const menuItems = [
  { name: "Dashboard", icon: "dashboard" },
  { name: "Employees", icon: "employees" },
  { name: "Projects", icon: "projects" },
  { name: "Tasks", icon: "tasks" },
  { name: "Notifications", icon: "notifications", badge: "4" },
  { name: "Profile", icon: "profile" },
];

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
  };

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
  );
}

function Profile() {
  const navigate = useNavigate();
  const currentUser = getUser();

  const [user, setUser] = useState(
    currentUser || { name: "", email: "", role: "" },
  );

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  function handleSave(e) {
    e.preventDefault();

    const updatedUser = {
      ...user,
      name: editName,
      email: editEmail,
    };

    setUser(updatedUser);
    saveUser(updatedUser);
    setIsEditing(false);
  }

  function handleCancel() {
    setEditName(user.name);
    setEditEmail(user.email);
    setIsEditing(false);
  }

  function handleSignOut() {
    clearUser();
    navigate("/login");
  }

  const initials = user.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="profile-layout">
      {/* Sidebar */}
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
            <a
              href="#"
              key={item.name}
              onClick={(e) => e.preventDefault()}
              className={`sidebar-link ${
                item.name === "Profile" ? "active" : ""
              }`}
              aria-current={item.name === "Profile" ? "page" : undefined}
            >
              <span className="sidebar-icon">
                <SidebarIcon type={item.icon} />
              </span>
              <span>{item.name}</span>

              {item.badge && (
                <span className="notification-badge">{item.badge}</span>
              )}
            </a>
          ))}
        </nav>

        <div className="sidebar-help">
          <div className="help-icon">✦</div>
          <h3>Need a hand?</h3>
          <p>Visit our quick start guide to learn more about WorkSphere.</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="profile-content">
        <header className="profile-header">
          <div>
            <h1>My Profile</h1>
            <p>Manage your personal information and account settings.</p>
          </div>

          <button className="signout-button" onClick={handleSignOut}>
            Sign Out ↗
          </button>
        </header>

        <section className="profile-card">
          <div className="profile-cover"></div>

          <div className="profile-main">
            <div className="profile-avatar">{initials || "U"}</div>

            <div className="profile-heading">
              <h2>{user.name}</h2>
              <p>{user.role}</p>
              <span className="active-badge">● Active</span>
            </div>

            {!isEditing && (
              <button
                className="edit-button"
                onClick={() => setIsEditing(true)}
              >
                ✎ Edit Profile
              </button>
            )}
          </div>

          <div className="profile-divider"></div>

          <div className="profile-details">
            <div className="details-heading">
              <h3>Personal Information</h3>
              <p>Your account details</p>
            </div>

            {isEditing ? (
              <form className="edit-form" onSubmit={handleSave}>
                <div className="profile-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </div>

                <div className="profile-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="profile-field">
                  <label>Role</label>
                  <input type="text" value={user.role} disabled />
                </div>

                <div className="edit-actions">
                  <button type="button" onClick={handleCancel}>
                    Cancel
                  </button>

                  <button type="submit">Save Changes</button>
                </div>
              </form>
            ) : (
              <div className="details-grid">
                <div className="profile-field">
                  <label>Full Name</label>
                  <p>{user.name}</p>
                </div>

                <div className="profile-field">
                  <label>Email Address</label>
                  <p>{user.email}</p>
                </div>

                <div className="profile-field">
                  <label>Role</label>
                  <p>{user.role}</p>
                </div>

                <div className="profile-field">
                  <label>Account Status</label>
                  <p className="status-text">Active</p>
                </div>
              </div>
            )}
          </div>
        </section>

        <p className="profile-footer">
          © 2026 WorkSphere. All rights reserved.
        </p>
      </main>
    </div>
  );
}

export default Profile;
