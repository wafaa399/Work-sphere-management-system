import { Navigate, Outlet } from 'react-router-dom'
import { getUser } from '../utils/auth'
import { homeRouteFor } from '../utils/currentMember'

/**
 * Role guard used as a layout route in App.jsx.
 *  - not signed in            -> /login
 *  - signed in, wrong role    -> that user's own dashboard
 *  - no `roles` given         -> any signed-in user may enter (shared pages)
 * getUser() re-validates the session against the stored accounts on every render,
 * so deleted accounts and tampered roles are rejected here too.
 */
export default function ProtectedRoute({ roles }) {
  const user = getUser()

  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeRouteFor(user.role)} replace />
  }
  return <Outlet />
}
