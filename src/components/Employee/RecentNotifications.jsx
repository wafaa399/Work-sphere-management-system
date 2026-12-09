import { useNavigate } from 'react-router-dom'
import NotificationItem from '../Notifications/NotificationItem'
import { markAsRead, notificationTarget } from '../../data/notifications'
import { loadTasks } from '../../data/tasks'

function RecentNotifications({ notifications }) {
  const navigate = useNavigate()

  function handleOpen(notification) {
    markAsRead(notification.id)
    navigate(notificationTarget(notification, loadTasks()))
  }

  return (
    <section className="ed-card">
      <div className="ed-card-head">
        <div>
          <p className="ed-eyebrow">STAY UPDATED</p>
          <h2>Recent notifications</h2>
        </div>
      </div>

      {notifications.length === 0 ? (
        <p className="ed-empty">You’re all caught up.</p>
      ) : (
        <div className="ed-notifications">
          {notifications.map((n) => (
            <NotificationItem key={n.id} notification={n} onOpen={handleOpen} />
          ))}
        </div>
      )}
    </section>
  )
}

export default RecentNotifications