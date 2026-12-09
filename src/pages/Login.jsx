import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { getUser, login } from '../utils/auth'
import { homeRouteFor } from '../utils/currentMember'
import { overallProjectProgress } from '../utils/progress'
import { loadProjects } from '../data/tasks'
import useLiveData from '../hooks/useLiveData'
import '../styles/login.css'

const EMAIL_RE = /^[^\s@]+@[^\s@]+$/

function Login() {
useLiveData() // re-render when projects change (other tab / focus / Projects page)
const [selectedRole, setSelectedRole] = useState('Employee')
const [showPassword, setShowPassword] = useState(false)
const [email, setEmail] = useState('')
const [password, setPassword] = useState('')
const [errors, setErrors] = useState({})
const [loading, setLoading] = useState(false)
const navigate = useNavigate()


const roles = [
{
name: 'Admin',
icon: (
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
<rect x="4" y="7" width="16" height="13" rx="2" />
<path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
<path d="M4 12h16M10 12v2h4v-2" />
</svg>
),
description: 'Manage everything',
},
{
name: 'Team Leader',
icon: (
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
<circle cx="10" cy="7" r="4" />
<path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
</svg>
),
description: 'Lead your team',
},
{
name: 'Employee',
icon: (
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
<circle cx="12" cy="8" r="4" />
<path d="M5 21v-2a7 7 0 0 1 14 0v2" />
</svg>
),
description: 'Get things done',
},
]

// Live overall PROJECT progress = average of every project's progress (same projects store as the Projects page)
const progress = overallProjectProgress(loadProjects())

// Already signed in with a valid account -> go straight to the role's dashboard
const existing = getUser()
if (existing) return <Navigate to={homeRouteFor(existing.role)} replace />

function validate() {
  const found = {}
  const cleanEmail = email.trim()
  if (!cleanEmail) found.email = 'Please enter your email address.'
  else if (!EMAIL_RE.test(cleanEmail)) found.email = 'Please enter a valid email address.'
  if (!password) found.password = 'Please enter your password.'
  return found
}

function handleSubmit(e) {
  e.preventDefault()
  const found = validate()
  setErrors(found)
  if (Object.keys(found).length > 0) return

  setLoading(true)
    // `selectedRole` is only a CHECK that the right account type is being used;
  // the real role always comes from the stored account inside login().
  const result = login(email, password, selectedRole)
  if (!result.ok) {
    setErrors({ form: result.error })
    setLoading(false)
    return
  }
  navigate(homeRouteFor(result.user.role), { replace: true })
}

return (
<div className="login-page">
  {/* Left Branding Section */}
  <section className="login-brand">

    <div className="brand-logo">
      <div className="logo-icon">W</div>
      <span>WorkSphere</span>
    </div>

    <div className="brand-content">
      <span className="brand-label">WORKSPACE MANAGEMENT</span>

      <h1>
        Make great work
        <br />
        feel <span>effortless.</span>
      </h1>

      <p>
        Your team, in sync. Bring your people, projects,
        and progress together in one beautiful workspace.
      </p>
    </div>

    <div className="floating-card progress-card">
      <div className="card-top">
        <span>Project Progress</span>
        <span className="card-icon">↗</span>
      </div>

      <h2>{progress}%</h2>

      <div
        className="progress-track"
        role="progressbar"
        aria-label="Project progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div className="progress-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <small>You're making great progress!</small>
    </div>

    <div className="floating-card team-card">
      <div className="team-avatars">
        <span>M</span>
        <span>S</span>
        <span>A</span>
        <span>+</span>
      </div>

      <div>
        <strong>Team is on track</strong>
        <small>Everyone is doing great!</small>
      </div>

      <div className="online-dot"></div>
    </div>

    <div className="brand-footer">
      © 2026 WorkSphere. All rights reserved.
    </div>

  </section>

  {/* Right Login Section */}
  <section className="login-form-section">

    <div className="mobile-logo">
      <div className="logo-icon">W</div>
      <span>WorkSphere</span>
    </div>

    <div className="login-container">

      <div className="welcome-text">
        <span className="welcome-label">WELCOME BACK</span>
        <h2>Sign in to your account</h2>
        <p>Enter your details to access your workspace.</p>
      </div>

      {/* Role Selection */}
      <div className="role-section">
        <label>Select your role</label>

        <div className="role-options">

          {roles.map((role) => (
            <button
              type="button"
              key={role.name}
              className={`role-card ${
                selectedRole === role.name ? 'selected' : ''
              }`}
              onClick={() => setSelectedRole(role.name)}
            >
              <span className="role-icon">{role.icon}</span>

              <strong>{role.name}</strong>

              <small>{role.description}</small>

              {selectedRole === role.name && (
                <span className="selected-check">✓</span>
              )}
            </button>
          ))}

        </div>
      </div>

      {/* Login Form */}
      <form className="login-form" onSubmit={handleSubmit} noValidate>

        {errors.form && (
          <div className="login-error" role="alert">{errors.form}</div>
        )}

        <div className="input-group">
          <label htmlFor="email">Email Address</label>

          <input
            type="email"
            id="email"
            placeholder="name@novalab.com"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <small className="field-error" role="alert">{errors.email}</small>}
        </div>

        <div className="input-group">
          <label htmlFor="password">Password</label>

          <div className="password-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
            />

            <button
              type="button"
              className="show-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <small className="field-error" role="alert">{errors.password}</small>}
        </div>

        <button type="submit" className="login-button" disabled={loading}>
          {loading ? 'Signing in…' : 'Enter WorkSphere'}
          <span>→</span>
        </button>

      </form>

      

    </div>
  </section>

</div>
)
}

export default Login