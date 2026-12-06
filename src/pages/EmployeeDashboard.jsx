import { Navigate } from 'react-router-dom'
import WeeklyProgress from '../components/Employee/WeeklyProgress.jsx'
import AssignedTasks from '../components/employee/AssignedTasks.jsx'
import MyTodoList from '../components/employee/MyTodoList.jsx'
import UpcomingDeadlines from '../components/Employee/UpcomingDeadlines.jsx'
import RecentNotifications from '../components/employee/RecentNotifications.jsx'
import useLiveData from '../hooks/useLiveData'
import { getUser } from '../utils/auth'
import { getCurrentMember, homeRouteFor } from '../utils/currentMember'
import { daysLeftInWeek, startOfWeek } from '../utils/format'
import { loadProjects, loadTasks } from '../data/tasks.js'
import { notificationsFor } from '../data/notifications'
import '../styles/employeeDashboard.css'

const STATUS_ORDER = { in_progress: 0, in_review: 1, todo: 2, done: 3 }

// Numbers for the purple banner, all calculated from the employee's own tasks
function buildWeeklyStats(tasks) {
  const total = tasks.length
  const completed = tasks.filter((t) => t.status === 'done').length
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length
  const percent = total ? Math.round((completed / total) * 100) : 0

  // "vs last week" compares tasks approved this week and the week before.
  // It needs `completedAt`, which TasksPage sets when the Leader approves a task.
  const thisWeekStart = startOfWeek()
  const lastWeekStart = new Date(thisWeekStart)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)

  const doneDates = tasks
    .filter((t) => t.status === 'done' && t.completedAt)
    .map((t) => new Date(t.completedAt))
  const thisWeek = doneDates.filter((d) => d >= thisWeekStart).length
  const lastWeek = doneDates.filter((d) => d >= lastWeekStart && d < thisWeekStart).length

  let trend = 0
  if (lastWeek > 0) trend = Math.round(((thisWeek - lastWeek) / lastWeek) * 100)
  else if (thisWeek > 0) trend = 100

  return { total, completed, inProgress, percent, trend, daysLeft: daysLeftInWeek() }
}

function EmployeeDashboard() {
  useLiveData()
  const user = getUser()

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'Employee') {
    return <Navigate to={homeRouteFor(user.role)} replace />
  }

  const member = getCurrentMember(user)
  const projects = loadProjects()
  const projectName = (id) => projects.find((p) => p.id === id)?.name || 'No project'

  const myTasks = loadTasks().filter((t) => t.assigneeId === member?.id)

  // Assigned tasks: active ones first, finished ones last
  const assigned = [...myTasks].sort(
    (a, b) =>
      (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9) ||
      (a.deadline || '').localeCompare(b.deadline || ''),
  )

  // Deadlines: unfinished tasks only, closest first
  const upcoming = myTasks
    .filter((t) => t.status !== 'done' && t.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 3)

  const notifications = notificationsFor(member?.id).slice(0, 3)

  return (
    <div className="ed-page">
      <WeeklyProgress stats={buildWeeklyStats(myTasks)} />

      <div className="ed-grid top">
        <AssignedTasks tasks={assigned.slice(0, 5)} projectName={projectName} />
        <MyTodoList ownerId={member?.id || 'guest'} />
      </div>

      <div className="ed-grid bottom">
        <UpcomingDeadlines tasks={upcoming} projectName={projectName} />
        <RecentNotifications notifications={notifications} />
      </div>
    </div>
  )
}

export default EmployeeDashboard