 import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUser, saveUser, clearUser } from '../utils/auth'
import AppNav from '../components/AppNav.jsx'
import '../styles/profile.css'

function Profile() {
  const navigate = useNavigate()

  const currentUser = getUser()

  const [user, setUser] = useState(
    currentUser || {
      name: '',
      email: '',
      role: '',
    }
  )

  const [isEditing, setIsEditing] = useState(false)

  const [editName, setEditName] = useState(user.name)
  const [editEmail, setEditEmail] = useState(user.email)

  if (!currentUser) {
    navigate('/login')
    return null
  }

  function handleSave(e) {
    e.preventDefault()

    const updatedUser = {
      ...user,
      name: editName,
      email: editEmail,
    }

    setUser(updatedUser)
    saveUser(updatedUser)
    setIsEditing(false)
  }

  function handleCancel() {
    setEditName(user.name)
    setEditEmail(user.email)
    setIsEditing(false)
  }

  function handleSignOut() {
    clearUser()
    navigate('/login')
  }

  const initials = user.name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <>
    <AppNav />
    <div className="profile-page">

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

          <div className="profile-avatar">
            {initials || 'U'}
          </div>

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

                <button type="submit">
                  Save Changes
                </button>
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

    </div>
    </>
  )
}

export default Profile
