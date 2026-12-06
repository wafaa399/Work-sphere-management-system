import { AtSign, Calendar, Check, ClipboardList, Folder, Mail, RotateCcw } from 'lucide-react'
import { timeAgo } from '../../utils/format'
import '../../styles/notifications.css'

// type -> icon + color tone
const TYPES = {
  assignment: { icon: ClipboardList, tone: 'purple' },
  review: { icon: Mail, tone: 'blue' },
  approved: { icon: Check, tone: 'green' },
  changes: { icon: RotateCcw, tone: 'pink' },
  deadline: { icon: Calendar, tone: 'orange' },
  project: { icon: Folder, tone: 'indigo' },
  mention: { icon: AtSign, tone: 'blue' },
}

function NotificationItem({ notification, onOpen }) {
  const { icon: Icon, tone } = TYPES[notification.type] || TYPES.project

  return (
    <button
      type="button"
      className={`nt-item ${notification.read ? 'read' : ''}`}
      onClick={() => onOpen?.(notification)}
    >
      <span className={`nt-icon ${tone}`}>
        <Icon size={18} />
      </span>

      <span className="nt-body">
        <strong>{notification.title}</strong>
        <span>{notification.message}</span>
        <small>{timeAgo(notification.createdAt)}</small>
      </span>

      {!notification.read && <span className="nt-dot" />}
    </button>
  )
}

export default NotificationItem