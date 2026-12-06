import { TEAM } from '../data/projects'
import { findMember } from '../data/tasks'

// Where each role lands after login / role switch
export function homeRouteFor(role) {
  if (role === 'Admin') return '/admin'
  if (role === 'Team Leader') return '/leader'
  return '/employee'
}

// Department shown on the Team Leader dashboard (keyed by leader id from data/projects.js)
export const DEPARTMENTS = {
  maya: 'Engineering',
  sara: 'Design',
  priya: 'Data',
  hana: 'Marketing',
}

// TEMPORARY demo fallback: login only saves { name, email, role }, so a user
// who is not named exactly like a TEAM member would see empty pages.
// Once Login saves `memberId`, findMember() finds the member and this is not used.
const DEMO_MEMBER_BY_ROLE = {
  'Team Leader': 'maya',
  Employee: 'daniel',
}

export function getCurrentMember(user) {
  if (!user) return null
  const found = findMember(user)
  if (found) return found
  const demoId = DEMO_MEMBER_BY_ROLE[user.role]
  return TEAM.find((m) => m.id === demoId) || null
}

// Id used to look up this user's notifications
export function recipientIdFor(user) {
  if (!user) return null
  if (user.role === 'Admin') return 'admin'
  return getCurrentMember(user)?.id ?? null
}

// "lina" -> "Lina", "maya.chen" -> "Maya Chen"
export function prettyName(name = '') {
  return name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ')
}

export function firstName(name = '') {
  return prettyName(name).split(' ')[0] || 'there'
}

export function initialsOf(name = '') {
  return prettyName(name)
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}