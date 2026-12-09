import { Link } from 'react-router-dom'
import { Calendar, ChevronRight } from 'lucide-react'
import { formatDate } from '../../utils/format'

const STATUS = {
  todo: { label: 'To Do', cls: 'todo' },
  in_progress: { label: 'In Progress', cls: 'progress' },
  in_review: { label: 'In Review', cls: 'review' },
  done: { label: 'Done', cls: 'done' },
}

const PRIORITY_COLOR = { High: '#e2557f', Medium: '#6366f1', Low: '#f59e0b' }

function AssignedTasks({ tasks, projectName }) {
  return (
    <section className="ed-card">
      <div className="ed-card-head">
        <div>
          <p className="ed-eyebrow">MY FOCUS</p>
          <h2>Assigned tasks</h2>
        </div>
        <span className="ed-pill blue">
          {tasks.length} task{tasks.length === 1 ? '' : 's'}
        </span>
      </div>

      {tasks.length === 0 ? (
        <p className="ed-empty">No tasks assigned to you yet.</p>
      ) : (
        <ul className="ed-task-list">
          {tasks.map((task) => {
            const status = STATUS[task.status] || STATUS.todo
            return (
              <li key={task.id}>
                <Link to={`/tasks?task=${task.id}`} className="ed-task">
                  <span
                    className="ed-task-bar"
                    style={{ background: PRIORITY_COLOR[task.priority] || '#6366f1' }}
                  />
                  <span className="ed-task-main">
                    <strong>{task.title}</strong>
                    <small>{projectName(task.projectId)}</small>
                  </span>
                  <span className={`ed-status ${status.cls}`}>{status.label}</span>
                  <span className="ed-task-date">
                    <Calendar size={13} /> {formatDate(task.deadline)}
                  </span>
                  <ChevronRight size={15} className="ed-chevron" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default AssignedTasks