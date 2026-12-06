import { Link } from 'react-router-dom'
import { ChevronRight, Folder } from 'lucide-react'
import { formatDate } from '../../utils/format'

const COLORS = ['#6366f1', '#3b82f6', '#f59e0b', '#10b981', '#e0568c']

function MyProjects({ projects, department }) {
  return (
    <section className="ld-card">
      <div className="ld-card-head">
        <div>
          <p className="ld-eyebrow">ADMIN ASSIGNMENTS</p>
          <h2>My projects</h2>
        </div>
        <Link to="/projects" className="ld-link">
          View projects <ChevronRight size={14} />
        </Link>
      </div>

      {projects.length === 0 ? (
        <p className="ld-empty">No projects assigned to you yet.</p>
      ) : (
        <ul className="ld-project-list">
          {projects.map((project, index) => {
            const color = COLORS[index % COLORS.length]
            return (
              <li key={project.id} className="ld-project">
                <span className="ld-project-icon" style={{ background: color }}>
                  <Folder size={18} />
                </span>

                <div className="ld-project-body">
                  <div className="ld-project-top">
                    <strong>{project.name}</strong>
                    <span>{project.progress}%</span>
                  </div>
                  <small>
                    {department} · {project.status} · Due {formatDate(project.deadline)}
                  </small>
                  <div className="ld-track">
                    <div
                      className="ld-fill"
                      style={{ width: `${project.progress}%`, background: color }}
                    />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default MyProjects