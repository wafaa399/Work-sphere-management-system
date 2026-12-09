import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import TasksPage from './pages/TasksPage.jsx'
import Projects from './pages/Projects.jsx'
import LeaderDashboard from './pages/LeaderDashboard.jsx'
import EmployeeDashboard from './pages/EmployeeDashboard.jsx'
import Notifications from './pages/Notifications.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'
import AdminLayout from './layouts/AdminLayout'
import AdminDashboardPage from './features/admin-dashboard/pages/AdminDashboardPage'
import EmployeesPage from './features/employees/pages/EmployeesPage'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { getUser } from './utils/auth'
import { homeRouteFor } from './utils/currentMember'

function landingPath() {
  const user = getUser()
  return user ? homeRouteFor(user.role) : '/login'
}

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={landingPath()} replace />}
      />

      <Route path="/login" element={<Login />} />

      {/* Every logged-in page lives inside the shared sidebar + top bar */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Shared pages: any signed-in user */}
          <Route path="/projects" element={<Projects />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />

          {/* Role-specific dashboards */}
          <Route element={<ProtectedRoute roles={['Team Leader']} />}>
            <Route path="/leader" element={<LeaderDashboard />} />
          </Route>
          <Route element={<ProtectedRoute roles={['Employee']} />}>
            <Route path="/employee" element={<EmployeeDashboard />} />
          </Route>

          {/* Admin Dashboard & Employees (Person 2) — Admin only */}
          <Route element={<ProtectedRoute roles={['Admin']} />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/employees" element={<EmployeesPage />} />
            </Route>
          </Route>
        </Route>
      </Route>

      {/* Unknown URLs: send people to "/" which redirects by role (or to /login) */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App