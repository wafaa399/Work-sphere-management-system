import { CHANGE_EVENT } from '../hooks/useLiveData'

const STORAGE_KEY = 'worksphereTodos'

// Shown the first time a person opens their dashboard
const DEFAULT_TODOS = [
  { id: 'todo-1', text: 'Review homepage copy', done: true },
  { id: 'todo-2', text: 'Prepare design handoff', done: false },
  { id: 'todo-3', text: 'Update weekly notes', done: false },
]

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

function save(ownerId, list) {
  const all = readAll()
  all[ownerId] = list
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

// Every member has their own list, keyed by member id
export function loadTodos(ownerId) {
  return readAll()[ownerId] ?? DEFAULT_TODOS
}

export function addTodo(ownerId, text) {
  const clean = text.trim()
  if (!clean) return
  save(ownerId, [
    ...loadTodos(ownerId),
    { id: `todo-${Date.now()}`, text: clean, done: false },
  ])
}

export function toggleTodo(ownerId, id) {
  save(
    ownerId,
    loadTodos(ownerId).map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
  )
}

export function removeTodo(ownerId, id) {
  save(
    ownerId,
    loadTodos(ownerId).filter((t) => t.id !== id),
  )
}