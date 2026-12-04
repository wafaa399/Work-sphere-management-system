# WorkSphere – Team & Project Management System

WorkSphere is a team and project management system developed as a Graduation Project as part of the Digital Egypt Pioneers Initiative (DEPI).

The platform is designed to help teams organize projects, assign responsibilities, track task progress, and improve collaboration between team members through a structured, role-based workspace.

## 🎯 Project Overview

Managing team projects can become challenging when tasks, responsibilities, and progress updates are scattered across different tools.

WorkSphere addresses this challenge by providing a centralized platform where team leaders can assign tasks, employees can manage their assigned work, and administrators can monitor overall project activities.

## 👥 User Roles

WorkSphere supports three main user roles:

### 1. Admin
- View all tasks across the system.
- Monitor project and task progress.
- Access a read-only view of task information.

### 2. Team Leader
- Manage tasks within their projects.
- Assign tasks to project team members.
- Set task priorities and deadlines.
- Review submitted tasks.
- Approve completed work or request changes with feedback.

### 3. Employee
- View tasks assigned specifically to them.
- Start working on assigned tasks.
- Submit completed work for review.
- View feedback from the Team Leader.
- Update and resubmit tasks when changes are requested.

## 🔄 Task Workflow

WorkSphere follows a structured task lifecycle:

1. **To Do:** The Team Leader creates and assigns a task to an employee.
2. **In Progress:** The assigned employee starts working on the task.
3. **In Review:** The employee submits the task for the Team Leader's review.
4. **Done:** The Team Leader approves the submitted task.

If changes are required, the Team Leader can send feedback and return the task to the employee for further work.

## ✨ Key Features

- Role-based interfaces for Admins, Team Leaders, and Employees.
- Task creation and assignment.
- Project-based team organization.
- Task status tracking through a Kanban-style board.
- Priority levels and deadlines.
- Task review and approval workflow.
- Feedback and comments for better communication.
- Task progress visibility.

## 🛠️ Technologies Used

- React.js
- JavaScript
- Vite
- HTML5
- CSS3
- Browser Local Storage

## 🚀 Getting Started

### Prerequisites
- Node.js
- npm

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd <project-folder>
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

## 🧩 Admin Dashboard & Employees (Person 2)

Available to users signed in with the **Admin** role (links appear in the top navigation):

| Route | Page |
| --- | --- |
| `/admin` | Admin Dashboard: Company Overview (24 employees, 4 projects), Task Momentum chart, Recent Activity |
| `/admin/employees` | Employees directory with search, department/status filters and **Add Employee** |

- Source: `src/features/admin-dashboard`, `src/features/employees`, `src/layouts/AdminLayout.tsx`
- Written in TypeScript + Tailwind CSS (styles scoped to these pages in `src/styles/person2.css`), charts with Recharts.
- Employees are stored in Local Storage under `worksphere.employees.v1` and exposed through `useEmployees()`.
- Tests: `npm test` · Type check: `npm run typecheck`

## 🎓 Project Purpose

WorkSphere is developed as a Graduation Project within the Digital Egypt Pioneers Initiative (DEPI), under the React Development track.

The project demonstrates the practical application of frontend development skills, teamwork, and software engineering concepts to build a solution for real-world team and project management needs.



---

**WorkSphere – Organize Work. Empower Teams. Deliver Results.**
