import { loadEmployees } from '../features/employees/data/employeeStore'

/*
 * Team directory = the Employees data source (worksphere.employees.v1).
 * There is NO separate hardcoded team list any more: Projects, Tasks, Notifications
 * and Dashboards all resolve people through these helpers.
 */

// Original colours of the first seven seed employees are kept so existing avatars look the same.
const LEGACY_COLORS = {
  maya: '#7456e0',
  omar: '#159c67',
  sara: '#e0568c',
  daniel: '#3b82f6',
  priya: '#d98a0b',
  leo: '#0ea5a4',
  hana: '#a855f7',
}
const PALETTE = ['#7456e0', '#159c67', '#e0568c', '#3b82f6', '#d98a0b', '#0ea5a4', '#a855f7', '#ef6c4d', '#4f8a3c', '#6d7bd9']

function colorFor(id) {
  if (LEGACY_COLORS[id]) return LEGACY_COLORS[id]
  let hash = 0
  for (const ch of String(id)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return PALETTE[hash % PALETTE.length]
}

function toMember(employee) {
  return {
    id: employee.id,
    name: employee.name,
    title: employee.jobTitle,
    email: employee.email,
    department: employee.department,
    role: employee.role, // 'Employee' | 'Team Leader'
    status: employee.status,
    color: colorFor(employee.id),
  }
}

export function getTeam() {
  return loadEmployees().map(toMember)
}

export function memberById(id) {
  if (!id) return null
  return getTeam().find((member) => member.id === id) || null
}

export function memberByName(name) {
  const key = String(name || '').trim().toLowerCase()
  if (!key) return null
  return getTeam().find((member) => member.name.trim().toLowerCase() === key) || null
}

export function leaderMembers() {
  return getTeam().filter((member) => member.role === 'Team Leader')
}

// Employees (not leaders) of one department, straight from the Employees page data
export function employeesInDepartment(department) {
  return getTeam().filter(
    (member) => member.role === 'Employee' && member.department === department,
  )
}
