import { findMember } from '../data/tasks'

// Where each role lands after login / role switch
export function homeRouteFor(role) {
  if (role === 'Admin') return '/admin'
  if (role === 'Team Leader') return '/leader'
  return '/employee'
}

// The signed-in person's record from the Employees data source (null for Admin).
// There is no demo fallback any more: nobody is ever shown another person's tasks.
export function getCurrentMember(user) {
  if (!user) return null
  return findMember(user)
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