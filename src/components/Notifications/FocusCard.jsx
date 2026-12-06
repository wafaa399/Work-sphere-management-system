import { Bell } from 'lucide-react'

function FocusCard({ onOpenSettings }) {
  return (
    <aside className="nt-focus">
      <span className="nt-focus-icon">
        <Bell size={20} />
      </span>
      <h3>Stay focused</h3>
      <p>
        Choose what deserves your attention. You can update notification
        preferences any time.
      </p>
      <button type="button" className="nt-focus-btn" onClick={onOpenSettings}>
        Notification settings
      </button>
    </aside>
  )
}

export default FocusCard