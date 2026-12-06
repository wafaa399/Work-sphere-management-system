import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { saveUser } from '../utils/auth'
import { homeRouteFor } from '../utils/currentMember'
import { TEAM } from '../data/projects'
import '../styles/login.css'

function Login() {
const [selectedRole, setSelectedRole] = useState('Employee')
const [showPassword, setShowPassword] = useState(false)
const [email, setEmail] = useState('')
const [password, setPassword] = useState('')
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

function handleSubmit(e) {
e.preventDefault()
const name = email.split('@')[0]

// If the name/id matches a team member, link the account to that member
const member = TEAM.find(
  (m) =>
    m.name.toLowerCase() === name.toLowerCase() ||
    m.id === name.toLowerCase(),
)

const user = {
  name: member ? member.name : name,
  email: email,
  role: selectedRole,
  memberId: member ? member.id : null,
}

saveUser(user)
navigate(homeRouteFor(selectedRole))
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

      <h2>72%</h2>

      <div className="progress-track">
        <div className="progress-fill"></div>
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
      <form className="login-form" onSubmit={handleSubmit}>

        <div className="input-group">
          <label htmlFor="email">Email Address</label>

          <input
            type="email"
            id="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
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
              required
            />

            <button
              type="button"
              className="show-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button type="submit" className="login-button">
          Enter WorkSphere
          <span>→</span>
        </button>

      </form>

      

    </div>
  </section>

</div>
)
}

export default Login