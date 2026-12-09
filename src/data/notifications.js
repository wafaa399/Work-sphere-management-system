import { CHANGE_EVENT } from '../hooks/useLiveData'

const STORAGE_KEY = 'worksphereNotifications'
const SETTINGS_KEY = 'worksphereNotificationSettings'

// Labels shown in the "Notification settings" window
export const NOTIFICATION_TYPE_LABELS = {
  assignment: { title: 'Task assignments', hint: 'New tasks and when work gets started' },
  review: { title: 'Review requests', hint: 'When a task is submitted for your review' },
  approved: { title: 'Approvals', hint: 'When your work is approved' },
  changes: { title: 'Change requests', hint: 'When feedback is sent back to you' },
  deadline: { title: 'Deadline reminders', hint: 'Tasks and projects that are due soon' },
  project: { title: 'Project updates', hint: 'New projects and progress changes' },
  comment: { title: 'Comments', hint: 'New comments and replies on your tasks' },
  mention: { title: 'Mentions', hint: 'When someone writes @your-name in a comment' },
}

// recipientId = an employee id from the Employees data source, or 'admin'
// type: 'review' | 'assignment' | 'approved' | 'changes' | 'comment' | 'deadline' | 'project' | 'mention'
// Optional task fields: taskId (opens that task on click), senderId / senderName, commentId, dedupeKey
export const INITIAL_NOTIFICATIONS = [
  { id: 'n1', taskId: 'task-3', recipientId: 'maya', type: 'review', title: 'Task submitted for review', message: 'Leo Martins submitted "Onboarding test cases" for review.', link: '/tasks', createdAt: '2026-12-06T09:40:00', read: false },
  { id: 'n2', recipientId: 'maya', type: 'deadline', title: 'Deadline approaching', message: 'Security Audit & Compliance is due on Dec 18.', link: '/projects', createdAt: '2026-12-06T08:00:00', read: false },
  { id: 'n3', taskId: 'task-2', recipientId: 'maya', type: 'assignment', title: 'Task started', message: 'Omar Haddad started "Rate limiting review".', link: '/tasks', createdAt: '2026-12-05T16:20:00', read: false },
  { id: 'n4', recipientId: 'maya', type: 'project', title: 'New project assigned', message: 'Admin assigned you as leader of AI Support Assistant.', link: '/projects', createdAt: '2026-12-04T11:00:00', read: false },
  { id: 'n5', recipientId: 'maya', type: 'approved', title: 'Project completed', message: 'API Gateway Migration was marked as completed.', link: '/projects', createdAt: '2026-12-01T10:00:00', read: true },
  { id: 'n6', taskId: 'task-1', recipientId: 'daniel', type: 'assignment', title: 'New task assigned', message: 'Maya Chen assigned you "Offline mode sync".', link: '/tasks', createdAt: '2026-12-06T09:00:00', read: false },
  { id: 'n7', taskId: 'task-1', recipientId: 'daniel', type: 'deadline', title: 'Deadline approaching', message: '"Offline mode sync" is due on Dec 15.', link: '/tasks', createdAt: '2026-12-05T08:00:00', read: false },
  { id: 'n11', taskId: 'task-1', recipientId: 'daniel', type: 'mention', title: 'You were mentioned', message: 'Maya Chen mentioned you on "Offline mode sync".', link: '/tasks', createdAt: '2026-12-06T10:05:00', read: false },
  { id: 'n8', recipientId: 'daniel', type: 'changes', title: 'Changes requested', message: 'Maya Chen asked for changes on "Onboarding flow QA".', link: '/tasks', createdAt: '2026-12-03T14:00:00', read: true },
  { id: 'n9', taskId: 'task-3', recipientId: 'leo', type: 'assignment', title: 'New task assigned', message: 'Maya Chen assigned you "Onboarding test cases".', link: '/tasks', createdAt: '2026-12-02T09:00:00', read: true },
  { id: 'n10', recipientId: 'admin', type: 'project', title: 'Project update', message: 'Security Audit & Compliance reached 85% progress.', link: '/projects', createdAt: '2026-12-05T12:00:00', read: false },
]

export function loadNotifications() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return INITIAL_NOTIFICATIONS
    const parsed = JSON.parse(saved)
    // Stored data can be stale/corrupted: only accept an array of objects
    if (!Array.isArray(parsed)) return INITIAL_NOTIFICATIONS
    return parsed.filter((n) => n && typeof n === 'object')
  } catch {
    return INITIAL_NOTIFICATIONS
  }
}

export function saveNotifications(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  // tell open pages in this tab (sidebar badge, dashboards) to refresh
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

// ---- per-person settings: which notification types they want to see
function readSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}
  } catch {
    return {}
  }
}

export function loadSettings(recipientId) {
  return readSettings()[recipientId] || {}
}

export function isTypeEnabled(settings, type) {
  return settings[type] !== false
}

export function setTypeEnabled(recipientId, type, enabled) {
  const all = readSettings()
  all[recipientId] = { ...(all[recipientId] || {}), [type]: enabled }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(all))
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

// Newest first, with the types the person turned off hidden
export function notificationsFor(recipientId) {
  const settings = loadSettings(recipientId)
  return loadNotifications()
    .filter((n) => n.recipientId === recipientId)
    .filter((n) => isTypeEnabled(settings, n.type))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function unreadCountFor(recipientId) {
  if (!recipientId) return 0
  return notificationsFor(recipientId).filter((n) => !n.read).length
}

let notificationCounter = 0

function nextNotificationId() {
  notificationCounter += 1
  return `n-${Date.now()}-${notificationCounter}-${Math.random().toString(36).slice(2, 6)}`
}

export function taskLink(taskId) {
  return `/tasks?task=${encodeURIComponent(taskId)}&section=comments`
}

// Call this when something happens (assign, submit, approve, request changes, comment).
// - always linked to the task when `taskId` is given
// - never notifies the person who caused the event
// - `dedupeKey` makes the same event produce only one notification per recipient
export function addNotification({
  recipientId,
  type,
  title,
  message,
  link,
  taskId = null,
  senderId = null,
  senderName = null,
  commentId = null,
  dedupeKey = null,
}) {
  if (!recipientId) return null
  if (senderId && senderId === recipientId) return null

  const existing = loadNotifications()
  if (dedupeKey && existing.some((n) => n.recipientId === recipientId && n.dedupeKey === dedupeKey)) {
    return null
  }

  const notification = {
    id: nextNotificationId(),
    recipientId,
    type,
    title,
    message,
    link: link || (taskId ? taskLink(taskId) : '/tasks'),
    taskId,
    senderId,
    senderName,
    commentId,
    dedupeKey,
    createdAt: new Date().toISOString(),
    read: false,
  }
  saveNotifications([notification, ...existing])
  return notification
}

// Where a click on a notification goes. New notifications carry a taskId; older stored ones
// only have the task title inside the message, so they are matched by that title.
export function notificationTarget(notification, tasks = []) {
  if (notification.taskId) return taskLink(notification.taskId)
  const quoted = /"([^"]+)"/.exec(notification.message || '')
  if (quoted && notification.type !== 'project' && notification.type !== 'deadline') {
    const task = tasks.find((t) => t.title === quoted[1])
    if (task) return taskLink(task.id)
  }
  return notification.link || '/notifications'
}

export function markAsRead(id) {
  saveNotifications(
    loadNotifications().map((n) => (n.id === id ? { ...n, read: true } : n)),
  )
}

export function markAllAsRead(recipientId) {
  saveNotifications(
    loadNotifications().map((n) =>
      n.recipientId === recipientId ? { ...n, read: true } : n,
    ),
  )
}