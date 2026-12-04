import { Navigate, Outlet } from 'react-router-dom';
import AppNav from '../components/AppNav.jsx';
import { EmployeesProvider } from '../features/employees/context/EmployeesContext';
import { getUser } from '../utils/auth';
import '../styles/person2.css';

export interface WorkSphereUser {
  name: string;
  email: string;
  role: 'Admin' | 'Team Leader' | 'Employee';
  memberId: string | null;
}

/**
 * Shell for the Admin Dashboard & Employees pages (Person 2).
 * Reuses the team's shared <AppNav /> and only allows signed-in Admins.
 */
export default function AdminLayout() {
  const user = getUser() as WorkSphereUser | null;

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'Admin') return <Navigate to="/projects" replace />;

  return (
    <EmployeesProvider>
      <AppNav />
      <div className="ws-scope min-h-[calc(100vh-63px)] bg-canvas">
        <main className="px-4 py-6 sm:px-6 lg:px-[7%] lg:py-8">
          <Outlet context={user} />
        </main>
      </div>
    </EmployeesProvider>
  );
}
