# WorkSphere Management System

React 18 + TypeScript + Vite + Tailwind CSS v4 · Recharts · lucide-react · React Router v6

```bash
npm install
npm run dev     # http://localhost:5173  → redirects to /admin
npm test        # Vitest + Testing Library
npm run build
```

## Module ownership

| Person | Module | Location / route |
| --- | --- | --- |
| 1 | Login & Profile | `/profile` (placeholder) |
| **2** | **Admin Dashboard & Employees** | `src/features/admin-dashboard` → `/admin`, `src/features/employees` → `/admin/employees` |
| 3 | Projects | `/projects` (placeholder) |
| 4 | Tasks Board | `/tasks` (placeholder) |
| 5 | TL/Employee dashboards & Notifications | `/notifications` (placeholder) |

Placeholders live in `src/pages/PlaceholderPage.tsx`; replace the route element in `src/App.tsx` with your page.

## Shared pieces other modules can reuse

- `src/layouts/AppLayout.tsx`: sidebar + top header shell (`<Outlet />`)
- `src/components/ui/*`: `Avatar`, `Modal`, `PageHeader`, `StatCard`
- `src/index.css`: design tokens (`brand-*`, `ink-*`, `canvas`) and `.ws-card`, `.ws-btn-primary`, `.ws-btn-ghost`, `.ws-input`, `.ws-label`
- `useEmployees()` from `src/features/employees/context/EmployeesContext.tsx`: the single employee data source
  (persisted to `localStorage` under `worksphere.employees.v1`). Useful for Person 4 (assign task) and Person 5.
