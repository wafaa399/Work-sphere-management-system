 import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { saveUser } from '../utils/auth'
import { TEAM, LEADERS } from '../data/projects'
import '../styles/login.css'

function Login() {
  const [selectedRole, setSelectedRole] = useState('Employee')
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
const [loginError, setLoginError] = useState('')
  const roles = [
    { name: 'Admin', icon: '👑', description: 'Manage everything' },
    { name: 'Team Leader', icon: '👥', description: 'Lead your team' },
    { name: 'Employee', icon: '💼', description: 'Get things done' },
  ]

function handleSubmit(e) {
  e.preventDefault()
  setLoginError('')

  const emailKey = email
    .trim()
    .split('@')[0]
    .toLowerCase()
    .replace(/[^a-z]/g, '')

  const member = TEAM.find((m) => {
    const fullName = m.name.toLowerCase().replace(/\s/g, '')
    return m.id === emailKey || fullName === emailKey
  })

  if (selectedRole === 'Team Leader') {
    if (!member || !LEADERS.includes(member.id)) {
      setLoginError('Use a Team Leader email: maya, sara, priya, or hana.')
      return
    }
  }

  if (selectedRole === 'Employee') {
    if (!member || LEADERS.includes(member.id)) {
      setLoginError('Use an Employee email: daniel, omar, or leo.')
      return
    }
  }

  const user = {
    name: member?.name || email.split('@')[0],
    email: email.trim(),
    role: selectedRole,
    memberId: member?.id || null,
  }

  saveUser(user)
  navigate('/projects')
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
            {loginError && (
  <p className="login-error" role="alert">
    {loginError}
  </p>
)}


            <button type="submit" className="login-button">
              Enter WorkSphere
              <span>→</span>
            </button>

          </form>

          <div className="demo-note">
            <span>✦</span>
            Demo mode — use any email and password to explore.
          </div>

        </div>

      </section>

    </div>
  )
}

export default Login
