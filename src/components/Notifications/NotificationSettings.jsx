import { X } from 'lucide-react'
import {
  NOTIFICATION_TYPE_LABELS,
  isTypeEnabled,
  loadSettings,
  setTypeEnabled,
} from '../../data/notifications'

// Window with one on/off switch per notification type.
// Turned-off types are hidden from the inbox, the dashboard and the sidebar badge.
function NotificationSettings({ recipientId, onClose }) {
  const settings = loadSettings(recipientId)

  return (
    <div className="nt-overlay" onClick={onClose}>
      <div
        className="nt-modal"
        role="dialog"
        aria-label="Notification settings"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="nt-modal-close" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>

        <p className="nt-eyebrow">PREFERENCES</p>
        <h2>Notification settings</h2>
        <p className="nt-modal-sub">Choose which updates show up in your inbox.</p>

        <ul className="nt-settings-list">
          {Object.entries(NOTIFICATION_TYPE_LABELS).map(([type, info]) => {
            const enabled = isTypeEnabled(settings, type)
            return (
              <li key={type} className="nt-setting">
                <span>
                  <strong>{info.title}</strong>
                  <small>{info.hint}</small>
                </span>
                <label className="nt-switch">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setTypeEnabled(recipientId, type, e.target.checked)}
                    aria-label={info.title}
                  />
                  <span className="nt-slider" />
                </label>
              </li>
            )
          })}
        </ul>

        <button type="button" className="nt-done-btn" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  )
}

export default NotificationSettings