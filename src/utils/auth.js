import { ADMIN_ACCOUNTS, findAdminByEmail } from '../config/adminAccounts'
import {
  findEmployeeByEmail,
  findEmployeeById,
  normalizeEmail,
} from '../features/employees/data/employeeStore'
import { TEAM } from '../data/projects'

/*
 * Centralized authentication utilities (DEMO — frontend only).
 * The role ALWAYS comes from stored account data (the fixed Admin list or the
 * employee database), never from the Login form or from the saved session alone.
 */

const SESSION_KEY = 'worksphereUser'
const EMAIL_RE = /^[^\s@]+@[^\s@]+$/

// Save user data
export function saveUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch {
    return null // corrupted JSON
  }
}

// Remove user data
export function clearUser() {
  localStorage.removeItem(SESSION_KEY)
}

/**
 * Re-checks a saved session against the real accounts.
 * Returns { accountId, role, memberId } from the stored account, or null when the
 * account no longer exists (e.g. the employee was deleted).
 */
function resolveAccount(session) {
  const byId = session.accountId
  if (typeof byId === 'string' && byId) {
    const admin = ADMIN_ACCOUNTS.find((a) => a.id === byId)
    if (admin) return { accountId: admin.id, role: 'Admin', memberId: null }
    const emp = findEmployeeById(byId)
    if (emp && emp.password) return employeeSession(emp)
    return null
  }
  // Older sessions without accountId: look the account up by email.
  const admin = findAdminByEmail(session.email)
  if (admin) return { accountId: admin.id, role: 'Admin', memberId: null }
  const emp = findEmployeeByEmail(session.email)
  if (emp) return employeeSession(emp)
  return null
}

function employeeSession(emp) {
  return {
    accountId: emp.id,
    role: emp.role,
    memberId: TEAM.some((m) => m.id === emp.id) ? emp.id : null,
  }
}

// Get the logged-in user (validated). Missing/corrupted/tampered/deleted -> null.
export function getUser() {
  const session = readSession()
  if (!session) return null
  const account = resolveAccount(session)
  if (!account) {
    clearUser()
    return null
  }
  return {
    ...session,
    name: session.name || '',
    email: session.email || '',
    ...account, // role comes from the stored account, not from localStorage session
  }
}

/**
 * Check email + password. On success the session is saved and the user returned.
 * `selectedRole` (the card chosen on the Login page) is ONLY compared with the role of the
 * authenticated account. It never grants or changes a role; on a mismatch nothing is saved.
 * @returns {{ ok: true, user: object } | { ok: false, error: string }}
 */
export const ROLE_MISMATCH_ERROR = 'The selected account type does not match your account.'

export function login(rawEmail, rawPassword, selectedRole) {
  const email = normalizeEmail(rawEmail)
  const password = String(rawPassword ?? '')

  if (!email) return { ok: false, error: 'Please enter your email address.' }
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'Please enter a valid email address.' }
  if (!password) return { ok: false, error: 'Please enter your password.' }

  let user

  // 1) Fixed Admin accounts are checked first and are completely separate from employees.
  const admin = findAdminByEmail(email)
  if (admin) {
    if (admin.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' }
    user = { accountId: admin.id, name: admin.name, email: admin.email, role: 'Admin', memberId: null }
  } else {
    // 2) Everyone else comes from the shared employee data source.
    const emp = findEmployeeByEmail(email)
    if (!emp) {
      return {
        ok: false,
        error: 'No active account was found for this email. If your account was removed, contact an administrator.',
      }
    }
    if (!emp.password) {
      return { ok: false, error: 'This account is not enabled for sign-in. Please contact an administrator.' }
    }
    if (emp.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' }
    user = { name: emp.name, email: emp.email, ...employeeSession(emp) }
  }

  // Checked only AFTER the password is verified, so it reveals nothing about other accounts.
  if (selectedRole !== undefined && selectedRole !== user.role) {
    return { ok: false, error: ROLE_MISMATCH_ERROR }
  }

  saveUser(user)
  return { ok: true, user }
}

export function hasRole(user, roles) {
  return Boolean(user) && roles.includes(user.role)
}
