import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

function PendingReviews({ reviews, memberById, projectById }) {
  return (
    <section className="ld-card">
      <div className="ld-card-head">
        <div>
          <p className="ld-eyebrow">APPROVAL QUEUE</p>
          <h2>Pending task reviews</h2>
        </div>
        <span className="ld-pill orange">{reviews.length} pending</span>
      </div>

      {reviews.length === 0 ? (
        <div className="ld-empty-state">
          <Sparkles size={16} />
          <p>No reviews waiting</p>
        </div>
      ) : (
        <ul className="ld-review-list">
          {reviews.map((task) => {
            const assignee = memberById(task.assigneeId)
            const project = projectById(task.projectId)
            return (
              <li key={task.id} className="ld-review">
                <span
                  className="ld-avatar sm"
                  style={{ background: assignee?.color || '#7456e0' }}
                >
                  {(assignee?.name || '?')
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)}
                </span>
                <div className="ld-review-body">
                  <strong>{task.title}</strong>
                  <small>
                    {assignee?.name || 'Unassigned'} · {project?.name || 'No project'}
                  </small>
                </div>
                <Link to={`/tasks?task=${task.id}`} className="ld-review-btn">
                  Review
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default PendingReviews