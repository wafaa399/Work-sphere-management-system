import NotificationItem from './NotificationItem'

function NotificationGroup({ label, items, onOpen }) {
  return (
    <div className="nt-group">
      <p className="nt-group-label">{label}</p>
      <div className="nt-group-list">
        {items.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  )
}

export default NotificationGroup