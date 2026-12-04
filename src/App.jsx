import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import TasksPage from './pages/TasksPage.jsx'
import Projects from './pages/Projects.jsx'
import AdminLayout from './layouts/AdminLayout'
import AdminDashboardPage from './features/admin-dashboard/pages/AdminDashboardPage'
import EmployeesPage from './features/employees/pages/EmployeesPage'
import { getUser } from './utils/auth'

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={getUser() ? '/projects' : '/login'}
            replace
          />
        }
      />

      <Route path="/login" element={<Login />} />

      <Route path="/projects" element={<Projects />} />
      <Route path="/tasks" element={<TasksPage />} />

      <Route path="/profile" element={<Profile />} />

      {/* Admin Dashboard & Employees (Person 2) */}
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/employees" element={<EmployeesPage />} />
      </Route>
    </Routes>
  )
}

export default App
