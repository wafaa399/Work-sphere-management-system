import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import { EmployeesProvider } from './features/employees/context/EmployeesContext';
import AdminDashboardPage from './features/admin-dashboard/pages/AdminDashboardPage';
import EmployeesPage from './features/employees/pages/EmployeesPage';
import PlaceholderPage from './pages/PlaceholderPage';

/**
 * Application routes.
 *
 * Person 2 (Admin Dashboard & Employees) owns `/admin` and `/admin/employees`.
 * The remaining routes are lightweight placeholders so the shared navigation works;
 * the owning team members replace them with their real pages.
 */
export default function App() {
  return (
    <EmployeesProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/admin" replace />} />

          {/* Person 2 */}
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/employees" element={<EmployeesPage />} />

          {/* Owned by other team members */}
          <Route path="/projects" element={<PlaceholderPage title="Project Hub" owner="Person 3" />} />
          <Route path="/tasks" element={<PlaceholderPage title="Tasks Board" owner="Person 4" />} />
          <Route
            path="/notifications"
            element={<PlaceholderPage title="Notifications" owner="Person 5" />}
          />
          <Route path="/profile" element={<PlaceholderPage title="Profile" owner="Person 1" />} />

          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </EmployeesProvider>
  );
}
