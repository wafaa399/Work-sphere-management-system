import { initialsOf } from '../../utils/currentMember'

function DepartmentMembers({ members, department }) {
  return (
    <section className="ld-card">
      <div className="ld-card-head">
        <div>
          <p className="ld-eyebrow">MY DEPARTMENT</p>
          <h2>{department} team members</h2>
        </div>
        <span className="ld-pill green">{members.length} available</span>
      </div>

      {members.length === 0 ? (
        <p className="ld-empty">No team members yet.</p>
      ) : (
        <div className="ld-members">
          {members.map((member) => (
            <div key={member.id} className="ld-member">
              <span className="ld-avatar" style={{ background: member.color }}>
                {initialsOf(member.name)}
              </span>
              <div className="ld-member-info">
                <strong>{member.name}</strong>
                <small>{member.title}</small>
              </div>
              <span className="ld-status">Active</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default DepartmentMembers