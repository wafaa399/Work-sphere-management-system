import { dayOfMonth, daysUntil, dueLabel, monthShort } from '../../utils/format'

function UpcomingDeadlines({ tasks, projectName }) {
  return (
    <section className="ed-card">
      <div className="ed-card-head">
        <div>
          <p className="ed-eyebrow">COMING UP</p>
          <h2>Upcoming deadlines</h2>
        </div>
      </div>

      {tasks.length === 0 ? (
        <p className="ed-empty">No upcoming deadlines. Nice and clear!</p>
      ) : (
        <ul className="ed-deadline-list">
          {tasks.map((task) => {
            const days = daysUntil(task.deadline)
            const urgent = days !== null && days <= 0
            return (
              <li key={task.id} className="ed-deadline">
                <span className={`ed-date-box ${urgent ? 'urgent' : ''}`}>
                  <small>{monthShort(task.deadline)}</small>
                  <strong>{dayOfMonth(task.deadline)}</strong>
                </span>
                <span className="ed-deadline-main">
                  <strong>{task.title}</strong>
                  <small>{projectName(task.projectId)}</small>
                </span>
                <span className={`ed-due ${urgent ? 'urgent' : ''}`}>
                  {dueLabel(task.deadline)}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default UpcomingDeadlines