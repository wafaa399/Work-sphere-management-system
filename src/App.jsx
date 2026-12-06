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
import { getUser } from './utils/auth'

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={getUser() ? '/projects' : '/login'} replace />}
      />

      <Route path="/login" element={<Login />} />

      {/* Every logged-in page lives inside the shared sidebar + top bar */}
      <Route element={<DashboardLayout />}>
        <Route path="/projects" element={<Projects />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/leader" element={<LeaderDashboard />} />
        <Route path="/employee" element={<EmployeeDashboard />} />
        <Route path="/notifications" element={<Notifications />} />

        {/* Admin Dashboard & Employees (Person 2) */}
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/employees" element={<EmployeesPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App