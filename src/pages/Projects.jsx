  import { REOPENED_PROGRESS } from '../utils/progress'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUser } from '../utils/auth'
import { CHANGE_EVENT } from '../hooks/useLiveData'
import { recordActivity } from '../features/admin-dashboard/data/activityStore'
import { COMPANY_DEPARTMENTS } from '../config/departments'
import { STATUSES } from '../data/projects'
import { findMember, loadProjects } from '../data/tasks'
import { employeesInDepartment, leaderMembers, memberById } from '../data/team'
import { addNotification } from '../data/notifications'
import '../styles/projects.css'

const STORAGE_KEY = 'worksphereProjects'
const TABS = ['All', 'Active', 'Completed', 'On hold']

const initialsOf = (name) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

function formatDate(iso) {
  if (!iso) return 'No deadline'
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const statusClass = (s) => s.toLowerCase().replace(' ', '-')

function AvatarGroup({ ids, max = 4 }) {
  const shown = ids.slice(0, max)
  const extra = ids.length - shown.length
  return (
    <div className="avatar-group">
      {shown.map((id) => {
        const m = memberById(id)
        if (!m) return null
        return (
          <span key={id} className="mini-avatar" style={{ background: m.color }} title={m.name}>
            {initialsOf(m.name)}
          </span>
        )
      })}
      {extra > 0 && <span className="mini-avatar more">+{extra}</span>}
    </div>
  )
}

function Projects() {
  const navigate = useNavigate()
  const user = getUser()

  const [projects, setProjects] = useState(loadProjects)
  const [activeTab, setActiveTab] = useState('All')
  const [showCreate, setShowCreate] = useState(false)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [projects])

  const role = user?.role || 'Employee'
  const currentMember = findMember(user)
  // Admin edits projects. Admin and Team Leaders can create them. Employees are view-only.
 const canManage = role === 'Admin'
const canCreate = role === 'Admin' // only the Admin creates projects
  // The Projects page is visible to EVERYONE who is signed in: every role sees every project.
  const visibleProjects = projects

  const counts = useMemo(() => {
    const c = { All: visibleProjects.length }
    STATUSES.forEach((s) => (c[s] = visibleProjects.filter((p) => p.status === s).length))
    return c
  }, [visibleProjects])

  const filtered =
    activeTab === 'All' ? visibleProjects : visibleProjects.filter((p) => p.status === activeTab)

  const selected = projects.find((p) => p.id === selectedId) || null

  function handleCreate(data) {
    if (!canCreate) return // safety guard: employees cannot create projects
    // A Team Leader can only create a project that they lead themselves.
  const leader = data.leader
    if (!leader || memberById(leader)?.role !== 'Team Leader') return
    // Members must be Employees of the chosen department (re-checked here, not only in the form).
    const allowed = new Set(employeesInDepartment(data.department).map((m) => m.id))
    const members = [leader, ...data.members.filter((id) => allowed.has(id))]
    const newProject = {
      ...data,
      leader,
      members: [...new Set(members)],
      id: 'p' + Date.now(),
      progress: data.status === 'Completed' ? 100 : 0,
    }
    setProjects((prev) => [newProject, ...prev])
    // everybody on the new project hears about it
    newProject.members
      .filter((id) => id !== currentMember?.id)
      .forEach((id) =>
        addNotification({
          recipientId: id,
          type: 'project',
          title: 'Added to a project',
          message: `${user?.name || 'Someone'} added you to ${newProject.name}.`,
          link: '/projects',
          senderId: currentMember?.id || null,
          senderName: user?.name || null,
          dedupeKey: `project-member:${newProject.id}:${id}`,
        }),
      )
    recordActivity({
      actor: user?.name || 'Admin',
      type: 'project_added',
      description: 'created project',
      target: newProject.name,
    })
    setShowCreate(false)
    setActiveTab('All')
  }

  function handleUpdate(id, changes) {
    if (!canManage) return // safety guard: only Admin can edit
    const existing = projects.find((p) => p.id === id)
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p
        const next = { ...p, ...changes }
        if (changes.status === 'Completed') {
          // remember the earlier progress so re-opening the project can restore it
          if (p.status !== 'Completed') next.progressBeforeCompleted = p.progress
          next.progress = 100
        } else if (changes.status && p.status === 'Completed' && changes.progress === undefined && p.progress >= 100) {
          // Completed -> Active / On hold: no longer 100%, so the overall progress goes down
          const before = p.progressBeforeCompleted
          next.progress = Number.isFinite(before) && before < 100 ? before : REOPENED_PROGRESS
          delete next.progressBeforeCompleted
        }
        return next
      })
    )
    if (existing) {
      recordActivity({
        actor: user?.name || 'Admin',
        type: 'project_updated',
        description: changes.status ? `marked ${changes.status.toLowerCase()}:` : 'updated project',
        target: changes.name || existing.name,
      })
    }
  }

  if (!user) return null

  return (
    <>
     

      <div className="projects-page">
        <header className="projects-header">
          <div>
            <h1>Project Hub</h1>
            <p>Track progress, teams and deadlines across every Nova Labs project.</p>
          </div>

          <div className="projects-header-right">
            <span className="role-pill">{role}</span>
            {canCreate && (
              <button className="create-button" onClick={() => setShowCreate(true)}>
                + Create project
              </button>
            )}
          </div>
        </header>

        {!canManage && (
          <div className="readonly-note">
  Read-only view of all projects. Only Admins can create or edit projects.
</div>
        )}

        <div className="filter-tabs" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              className={`filter-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              <span className="tab-count">{counts[tab]}</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="projects-empty">
            <h3>No projects here yet</h3>
            <p>
              {activeTab === 'All'
                ? 'There are no projects yet.'
                : `There are no ${activeTab.toLowerCase()} projects right now.`}
            </p>
          </div>
        ) : (
          <section className="projects-grid">
            {filtered.map((p) => {
              const leader = memberById(p.leader)
              return (
                <article
                  key={p.id}
                  className="project-card"
                  tabIndex={0}
                  onClick={() => setSelectedId(p.id)}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedId(p.id)}
                >
                  <div className="project-card-top">
                    <h3>{p.name}</h3>
                    <span className={`status-badge ${statusClass(p.status)}`}>● {p.status}</span>
                  </div>

                  <p className="project-desc">{p.description}</p>

                  <div className="progress-row">
                    <span>Progress</span>
                    <strong>{p.progress}%</strong>
                  </div>
                  <div className="project-progress-track">
                    <div
                      className={`project-progress-fill ${statusClass(p.status)}`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>

                  <div className="project-card-footer">
                    <AvatarGroup ids={p.members} />
                    <div className="due">
                      <small>Due</small>
                      <span>{formatDate(p.deadline)}</span>
                    </div>
                  </div>
                  {leader && (
                    <div className="lead-line">
                      Led by {leader.name}
                      {p.department ? ` · ${p.department}` : ''}
                    </div>
                  )}
                </article>
              )
            })}
          </section>
        )}

        <p className="profile-footer">© 2026 WorkSphere. All rights reserved.</p>
      </div>

      {showCreate && (
        <CreateModal
          role={role}
          leaderName={currentMember?.name}
          onClose={() => setShowCreate(false)}
          onCreate={handleCreate}
        />
      )}

      {selected && (
        <DetailDrawer
          project={selected}
          canManage={canManage}
          onClose={() => setSelectedId(null)}
          onUpdate={(changes) => handleUpdate(selected.id, changes)}
        />
      )}
    </>
  )
}

function CreateModal({ role, leaderName, onClose, onCreate }) {
  const leaders = leaderMembers()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [leader, setLeader] = useState(leaders[0]?.id || '')
  const [department, setDepartment] = useState('')
  const [memberIds, setMemberIds] = useState([])
  const [deadline, setDeadline] = useState('')
  const [status, setStatus] = useState('Active')

  // Employees come straight from the Employees data source, filtered by the chosen department.
  const departmentEmployees = department ? employeesInDepartment(department) : []

  function changeDepartment(value) {
    setDepartment(value)
    setMemberIds([]) // never keep people from the previous department
  }

  function toggleMember(id) {
    setMemberIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!department) return
    onCreate({
      name: name.trim(),
      description: description.trim(),
      leader,
      department,
      members: memberIds,
      deadline,
      status,
    })
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <h2>Create project</h2>
            <p>Set up a new project for your team.</p>
          </div>
          <button type="button" className="close-x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="form-field">
          <label>Project Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Customer Portal Revamp"
            required
          />
        </div>

        <div className="form-field">
          <label>Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this project about?"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Team Leader</label>
            {role === 'Team Leader' ? (
              <input type="text" value={leaderName || ''} readOnly aria-label="Team Leader" />
            ) : (
              <select value={leader} onChange={(e) => setLeader(e.target.value)}>
                {leaders.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="form-field">
            <label>Initial Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="project-department">Department</label>
          <select
            id="project-department"
            value={department}
            onChange={(e) => changeDepartment(e.target.value)}
            required
          >
            <option value="">Select department</option>
            {COMPANY_DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Project Members</label>
          {!department ? (
            <p className="readonly-hint">Choose a department to see its employees.</p>
          ) : departmentEmployees.length === 0 ? (
            <p className="readonly-hint">There are no employees in {department} yet.</p>
          ) : (
            <ul className="member-list" aria-label="Project members">
              {departmentEmployees.map((m) => (
                <li key={m.id}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', width: '100%' }}>
                    <input
                      type="checkbox"
                      checked={memberIds.includes(m.id)}
                      onChange={() => toggleMember(m.id)}
                    />
                    <span className="mini-avatar big" style={{ background: m.color }}>
                      {initialsOf(m.name)}
                    </span>
                    <span>
                      <strong>{m.name}</strong>
                      <small style={{ display: 'block' }}>{m.title}</small>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          {memberIds.length > 0 && (
            <p className="readonly-hint">{memberIds.length} selected</p>
          )}
        </div>

        <div className="form-field">
          <label>Deadline</label>
          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
        </div>

        <div className="modal-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary">
            Create project
          </button>
        </div>
      </form>
    </div>
  )
}

function DetailDrawer({ project, canManage, onClose, onUpdate }) {
  const leader = memberById(project.leader)

  return (
    <div className="overlay drawer-overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className={`status-badge ${statusClass(project.status)}`}>● {project.status}</span>
            <h2 style={{ marginTop: 12 }}>{project.name}</h2>
          </div>
          <button className="close-x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <p className="drawer-desc">{project.description}</p>

        <div className="progress-row">
          <span>Progress</span>
          <strong>{project.progress}%</strong>
        </div>
        <div className="project-progress-track">
          <div
            className={`project-progress-fill ${statusClass(project.status)}`}
            style={{ width: `${project.progress}%` }}
          />
        </div>

        {canManage && (
          <div className="form-field" style={{ marginTop: 18 }}>
            <label>Update progress</label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={project.progress}
              onChange={(e) => onUpdate({ progress: Number(e.target.value) })}
              className="range"
            />
          </div>
        )}

        <div className="drawer-grid">
          <div className="profile-field">
            <label>Team Leader</label>
            <p>{leader?.name}</p>
          </div>
          <div className="profile-field">
            <label>Deadline</label>
            <p>{formatDate(project.deadline)}</p>
          </div>
          {project.department && (
            <div className="profile-field">
              <label>Department</label>
              <p>{project.department}</p>
            </div>
          )}
        </div>

        <div className="profile-field">
          <label>Team Members</label>
          <ul className="member-list">
            {project.members.map((id) => {
              const m = memberById(id)
              if (!m) return null
              return (
                <li key={id}>
                  <span className="mini-avatar big" style={{ background: m.color }}>
                    {initialsOf(m.name)}
                  </span>
                  <div>
                    <strong>{m.name}</strong>
                    <small>{m.title}</small>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {canManage ? (
          <div className="form-field">
            <label>Status</label>
            <div className="status-switch">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  className={project.status === s ? `on ${statusClass(s)}` : ''}
                  onClick={() => onUpdate({ status: s })}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="readonly-hint">Only Admins can edit project details.</p>
        )}
      </aside>
    </div>
  )
}

export default Projects
