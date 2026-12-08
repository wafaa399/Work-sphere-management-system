import { useEffect, useReducer } from 'react'

// Fired by our own code when data changes inside the SAME tab
export const CHANGE_EVENT = 'worksphere:change'

const WATCHED_KEYS = [
  'worksphereTasks',
  'worksphereProjects',
  'worksphereNotifications',
  'worksphereTodos',
  'worksphereNotificationSettings',
  'worksphereUser',
  'worksphere.employees.v1',
  'worksphereActivities',
]

/**
 * Re-renders the component whenever WorkSphere data changes:
 *  - in another browser tab  (the native "storage" event)
 *  - in this tab             (our CHANGE_EVENT, fired by notifications.js)
 *  - when you come back to this tab (focus)
 * Call it once at the top of a page/layout that reads from localStorage.
 */
export default function useLiveData() {
  const [, refresh] = useReducer((n) => n + 1, 0)

  useEffect(() => {
    function onStorage(event) {
      if (event.key === null || WATCHED_KEYS.includes(event.key)) refresh()
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener(CHANGE_EVENT, refresh)
    window.addEventListener('focus', refresh)

    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(CHANGE_EVENT, refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])
}