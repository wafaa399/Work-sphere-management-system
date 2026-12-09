import { AtSign, Calendar, Check, ClipboardList, Folder, Mail, MessageSquare, RotateCcw } from 'lucide-react'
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
  comment: { icon: MessageSquare, tone: 'blue' },
  mention: { icon: AtSign, tone: 'blue' },
}

function fullDate(iso) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function NotificationItem({ notification, onOpen }) {
  const { icon: Icon, tone } = TYPES[notification.type] || TYPES.project

  return (
    <button
      type="button"
      className={`nt-item ${notification.read ? 'read' : 'unread'}`}
      aria-label={`${notification.read ? 'Read' : 'Unread'}: ${notification.title}`}
      onClick={() => onOpen?.(notification)}
    >
      <span className={`nt-icon ${tone}`}>
        <Icon size={18} />
      </span>

      <span className="nt-body">
        <strong>{notification.title}</strong>
        <span>{notification.message}</span>
        <small>
          {notification.senderName ? `From ${notification.senderName} · ` : ''}
          {fullDate(notification.createdAt)} · {timeAgo(notification.createdAt)}
        </small>
      </span>

      {!notification.read && <span className="nt-dot" />}
    </button>
  )
}

export default NotificationItem