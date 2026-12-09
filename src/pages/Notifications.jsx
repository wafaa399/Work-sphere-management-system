import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CheckCheck } from 'lucide-react'
import NotificationGroup from '../components/Notifications/NotificationGroup.jsx'
import FocusCard from '../components/Notifications/FocusCard.jsx'
import NotificationSettings from '../components/Notifications/NotificationSettings.jsx'
import useLiveData from '../hooks/useLiveData'
import { getUser } from '../utils/auth'
import { recipientIdFor } from '../utils/currentMember'
import { groupByPeriod } from '../utils/format'
import { markAllAsRead, markAsRead, notificationsFor } from '../data/notifications'
import { loadTasks } from '../data/tasks'
import '../styles/notifications.css'

const EMPTY_TEXT = {
  all: 'You’re all caught up.',
  unread: 'No unread notifications.',
  mentions: 'No mentions yet.',
}

function Notifications() {
  useLiveData()
  const navigate = useNavigate()
  const [tab, setTab] = useState('all')
  const [settingsOpen, setSettingsOpen] = useState(false)

  const user = getUser()
  if (!user) return <Navigate to="/login" replace />

  const recipientId = recipientIdFor(user)
  const all = notificationsFor(recipientId)
  const unreadCount = all.filter((n) => !n.read).length

  const shown = all.filter((n) => {
    if (tab === 'unread') return !n.read
    if (tab === 'mentions') return n.type === 'mention'
    return true
  })
  const groups = groupByPeriod(shown)

  function handleOpen(notification) {
    markAsRead(notification.id)
    // opens the related task (with its comments) when the notification belongs to a task
    navigate(notificationTarget(notification, loadTasks()))
  }

  return (
    <div className="nt-page">
      <header className="nt-header">
        <div>
          <p className="nt-eyebrow">YOUR INBOX</p>
          <h1>Notifications</h1>
          <p className="nt-sub">Stay in the loop without getting overwhelmed.</p>
        </div>

        <button
          type="button"
          className="nt-markall"
          onClick={() => markAllAsRead(recipientId)}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={16} /> Mark all as read
        </button>
      </header>

      <div className="nt-layout">
        <section className="nt-card">
          <div className="nt-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'all'}
              className={`nt-tab ${tab === 'all' ? 'active' : ''}`}
              onClick={() => setTab('all')}
            >
              All
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'unread'}
              className={`nt-tab ${tab === 'unread' ? 'active' : ''}`}
              onClick={() => setTab('unread')}
            >
              Unread
              {unreadCount > 0 && <span className="nt-tab-count">{unreadCount}</span>}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'mentions'}
              className={`nt-tab ${tab === 'mentions' ? 'active' : ''}`}
              onClick={() => setTab('mentions')}
            >
              Mentions
            </button>
          </div>

          {groups.length === 0 ? (
            <p className="nt-empty">{EMPTY_TEXT[tab]}</p>
          ) : (
            groups.map((group) => (
              <NotificationGroup
                key={group.key}
                label={group.label}
                items={group.items}
                onOpen={handleOpen}
              />
            ))
          )}
        </section>

        <FocusCard onOpenSettings={() => setSettingsOpen(true)} />
      </div>

      {settingsOpen && (
        <NotificationSettings
          recipientId={recipientId}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  )
}

export default Notifications