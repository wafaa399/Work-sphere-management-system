import { TrendingUp } from 'lucide-react'

function WeeklyProgress({ stats }) {
  const { total, completed, inProgress, percent, daysLeft, trend } = stats
  const remaining = total - completed

  let heading = `You’re ${percent}% there`
  let hint = `Complete ${remaining} more task${remaining === 1 ? '' : 's'} to finish everything assigned to you.`

  if (total === 0) {
    heading = 'No tasks yet'
    hint = 'Your Team Leader has not assigned you any tasks yet.'
  } else if (remaining === 0) {
    heading = 'All done — great work!'
    hint = 'Every task assigned to you is complete.'
  }

  return (
    <section className="ed-banner">
      <div className="ed-banner-text">
        <p className="ed-eyebrow light">WEEKLY PROGRESS</p>
        <h1>{heading}</h1>
        <p className="ed-banner-hint">{hint}</p>

        <div className="ed-banner-track">
          <div className="ed-banner-fill" style={{ width: `${percent}%` }} />
        </div>

        <div className="ed-banner-stats">
          <span><b>{completed}</b> completed</span>
          <span><b>{inProgress}</b> in progress</span>
          <span>
            <b>{daysLeft === 0 ? 'Last' : daysLeft}</b>{' '}
            {daysLeft === 0 ? 'day of the week' : `day${daysLeft === 1 ? '' : 's'} left`}
          </span>
        </div>
      </div>

      <div className="ed-trend">
        <TrendingUp size={20} />
        <strong>
          {trend > 0 ? '+' : ''}
          {trend}%
        </strong>
        <small>vs last week</small>
      </div>
    </section>
  )
}

export default WeeklyProgress