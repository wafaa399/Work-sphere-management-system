import { Link, Navigate } from 'react-router-dom'
import { Clock, Folder, Plus, TrendingUp, Users } from 'lucide-react'
import MyProjects from '../components/leader/MyProjects.jsx'
import PendingReviews from '../components/leader/PendingReviews.jsx'
import DepartmentMembers from '../components/leader/DepartmentMembers.jsx'
import { getUser } from '../utils/auth'
import useLiveData from '../hooks/useLiveData'
import {
  DEPARTMENTS,
  firstName,
  getCurrentMember,
  homeRouteFor,
} from '../utils/currentMember'
import { loadProjects, loadTasks } from '../data/tasks.js'
import { TEAM } from '../data/projects'
import '../styles/leaderDashboard.css'

function LeaderDashboard() {
  useLiveData()
  const user = getUser()

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'Team Leader') {
    return <Navigate to={homeRouteFor(user.role)} replace />
  }

  const leader = getCurrentMember(user)
  const department = DEPARTMENTS[leader?.id] || 'Team'

  // Everything below comes from the shared data, so it stays in sync with Projects & Tasks pages
  const projects = loadProjects().filter((p) => p.leader === leader?.id)
  const projectIds = new Set(projects.map((p) => p.id))
  const pendingReviews = loadTasks().filter(
    (t) => t.status === 'in_review' && projectIds.has(t.projectId),
  )

  const memberIds = [...new Set(projects.flatMap((p) => p.members))].filter(
    (id) => id !== leader?.id,
  )
  const members = memberIds
    .map((id) => TEAM.find((m) => m.id === id))
    .filter(Boolean)

  const progress = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
    : 0

  const memberById = (id) => TEAM.find((m) => m.id === id)
  const projectById = (id) => projects.find((p) => p.id === id)

  const stats = [
    { tone: 'purple', icon: Users, value: members.length, label: 'Department members', tag: department },
    { tone: 'blue', icon: Folder, value: projects.length, label: 'Assigned projects', tag: 'Admin assigned' },
    {
      tone: 'orange',
      icon: Clock,
      value: pendingReviews.length,
      label: 'Pending reviews',
      tag: pendingReviews.length ? 'Needs attention' : 'All clear',
    },
    {
      tone: 'green',
      icon: TrendingUp,
      value: `${progress}%`,
      label: 'Milestones reached',
      tag: progress >= 50 ? 'On track' : 'Behind',
    },
  ]

  return (
    <div className="ld-page">
        <header className="ld-header">
          <div>
            <p className="ld-eyebrow">{department.toUpperCase()} WORKSPACE</p>
            <h1>Lead with clarity, {firstName(user.name)}</h1>
            <p className="ld-sub">
              Your department, assigned projects, and reviews are all in one place.
            </p>
          </div>

          <Link to="/tasks?new=1" className="ld-assign-btn">
            <Plus size={16} /> Assign task
          </Link>
        </header>

        <section className="ld-stats">
          {stats.map(({ tone, icon: Icon, value, label, tag }) => (
            <div key={label} className={`ld-stat ${tone}`}>
              <div className="ld-stat-top">
                <span className="ld-stat-icon">
                  <Icon size={17} />
                </span>
                <span className="ld-stat-tag">{tag}</span>
              </div>
              <strong>{value}</strong>
              <small>{label}</small>
            </div>
          ))}
        </section>

        <div className="ld-grid">
          <MyProjects projects={projects} department={department} />
          <PendingReviews
            reviews={pendingReviews}
            memberById={memberById}
            projectById={projectById}
          />
        </div>

        <DepartmentMembers members={members} department={department} />
    </div>
  )
}

export default LeaderDashboard