/*
 * Single place that defines progress for the whole app.
 *
 * PROJECT progress (Login "Project Progress" card):
 *
 *   overall % = round( sum of every project's progress / number of projects )
 *
 * It reuses the numeric `progress` (0-100) field that the Projects page already stores
 * on each project (localStorage `worksphereProjects`, seeded by INITIAL_PROJECTS). No projects -> 0.
 *
 * TASK completion (Admin Task Momentum chart, unchanged):
 *
 *   task % = round( completed tasks / total tasks x 100 ), completed = status "done". No tasks -> 0.
 */

/** Progress a project falls back to when it is re-opened from "Completed" and no earlier value was saved. */
export const REOPENED_PROGRESS = 90

/** One project's progress as shown on the Projects page, clamped to 0-100. */
export function projectProgress(project) {
  if (!project || typeof project !== 'object') return 0
  const n = Number(project.progress)
  if (project.progress !== null && project.progress !== '' && Number.isFinite(n)) {
    return Math.min(100, Math.max(0, n))
  }
  // Missing/invalid numeric progress: derive it from the status instead.
  return project.status === 'Completed' ? 100 : 0
}

export function overallProjectProgress(projects) {
  const list = Array.isArray(projects) ? projects.filter((p) => p && typeof p === 'object') : []
  if (list.length === 0) return 0
  const sum = list.reduce((total, p) => total + projectProgress(p), 0)
  return Math.round(sum / list.length)
}

export const COMPLETED_STATUS = 'done'

export function countCompleted(tasks) {
  return Array.isArray(tasks)
    ? tasks.filter((t) => t && t.status === COMPLETED_STATUS).length
    : 0
}

export function completionPercent(tasks) {
  const total = Array.isArray(tasks) ? tasks.filter(Boolean).length : 0
  if (total === 0) return 0
  return Math.round((countCompleted(tasks) / total) * 100)
}
