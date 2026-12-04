import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Users } from 'lucide-react';
import PageHeader from '../../../components/ui/PageHeader';
import { useEmployees } from '../../employees/context/EmployeesContext';
import CompanyOverview from '../components/CompanyOverview';
import RecentActivity from '../components/RecentActivity';
import TaskMomentumChart from '../components/TaskMomentumChart';
import { RECENT_ACTIVITY, TOTAL_PROJECTS, type Activity } from '../data/dashboardData';

function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function AdminDashboardPage() {
  const { employees } = useEmployees();

  // Newly added employees appear in the activity feed alongside the mock events.
  const activities = useMemo<Activity[]>(() => {
    const joined: Activity[] = employees
      .filter((e) => e.createdAt)
      .map((e) => ({
        id: `joined-${e.id}`,
        actor: e.name,
        type: 'employee_joined',
        description: `joined the ${e.department} team as`,
        target: e.jobTitle,
        timestamp: e.createdAt!,
      }));
    return [...joined, ...RECENT_ACTIVITY].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [employees]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title={`${greeting()}, Amira`}
        description="Here's how your company is moving this week."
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

      <CompanyOverview employees={employees} totalProjects={TOTAL_PROJECTS} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TaskMomentumChart />
        </div>
        <RecentActivity activities={activities} />
      </div>
    </div>
  );
}
