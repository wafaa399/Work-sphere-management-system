import { Link, useOutletContext } from 'react-router-dom';
import { UserPlus, Users } from 'lucide-react';
import PageHeader from '../../../components/ui/PageHeader';
import { loadProjects, loadTasks } from '../../../data/tasks.js';
import useLiveData from '../../../hooks/useLiveData.js';
import type { WorkSphereUser } from '../../../layouts/AdminLayout';
import { useEmployees } from '../../employees/context/EmployeesContext';
import CompanyOverview from '../components/CompanyOverview';
import RecentActivity from '../components/RecentActivity';
import TaskMomentumChart from '../components/TaskMomentumChart';
import {
  buildRecentActivities,
  type ProjectRecord,
  type TaskRecord,
} from '../data/dashboardData';

function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function AdminDashboardPage() {
  // Re-render automatically whenever tasks, projects, employees, or activities change in localStorage.
  useLiveData();

  const user = useOutletContext<WorkSphereUser | undefined>();
  const { employees } = useEmployees();
  const projects = loadProjects() as ProjectRecord[];
  const tasks = loadTasks() as TaskRecord[];
  const activities = buildRecentActivities();

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Admin';

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title={`${greeting()}, ${firstName}`}
        description="Here's how your company is moving right now."
        actions={
          <>
            <Link to="/admin/employees" className="ws-btn-ghost">
              <Users className="size-4" /> View employees
            </Link>
            <Link to="/admin/employees?add=1" className="ws-btn-primary">
              <UserPlus className="size-4" /> Add employee
            </Link>
          </>
        }
      />

      <CompanyOverview employees={employees} projects={projects} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TaskMomentumChart tasks={tasks} projects={projects} />
        </div>
        <RecentActivity activities={activities} />
      </div>
    </div>
  );
}
