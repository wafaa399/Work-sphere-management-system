import { useState } from "react";
import { COLUMNS, PRIORITIES } from "../data/tasks";
import { LEADERS, TEAM } from "../data/projects";
import "../styles/tasksBoard.css";

const memberById = (id) => TEAM.find((member) => member.id === id);
const initialsOf = (name = "?") =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
const formatDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "No deadline";

function Avatar({ id }) {
  const member = memberById(id);
  return (
    <span
      className="task-avatar"
      style={{ background: member?.color || "#8b7be8" }}
      title={member?.name || "Assignee"}
    >
      {initialsOf(member?.name)}
    </span>
  );
}

function TaskActions({ task, role, memberId, onMove, renderReviewActions }) {
  if (role === "Admin") {
    return <span className="task-note">Read only</span>;
  }

  if (role === "Team Leader") {
    return task.status === "in_review"
      ? (renderReviewActions?.(task) ?? null)
      : null;
  }

  // Only the employee assigned to this task can perform actions.
  if (role !== "Employee" || !memberId || task.assigneeId !== memberId) {
    return null;
  }

  const next = {
    todo: ["in_progress", "Start task"],
    in_progress: ["in_review", "Submit for review"],
  }[task.status];

  if (next) {
    return (
      <button
        type="button"
        className="task-button task-employee-action"
        onClick={(event) => {
          event.stopPropagation();
          onMove(task.id, next[0]);
        }}
      >
        {next[1]}
      </button>
    );
  }

  return task.status === "in_review" ? (
    <span className="task-note">Waiting for Team Leader approval</span>
  ) : null;
}

function TasksBoard({
  tasks,
  projects,
  role,
  memberId,
  onMove,
  onComment,
  renderReviewActions,
}) {
  const [openId, setOpenId] = useState(null);
  const openTask = tasks.find((task) => task.id === openId);
  const projectName = (id) =>
    projects.find((project) => project.id === id)?.name || "Unknown project";
  const actionProps = { role, memberId, onMove, renderReviewActions };

  return (
    <>
      <div className="board">
        {COLUMNS.map((column) => {
          const items = tasks.filter((task) => task.status === column.id);
          return (
            <section key={column.id} className="board-column">
              <h2>
                {column.title} <span>{items.length}</span>
              </h2>
              {items.length === 0 && (
                <p className="board-empty">All clear here</p>
              )}
              {items.map((task) => (
                <article
                  key={task.id}
                  className="task-card"
                  onClick={() => setOpenId(task.id)}
                >
                  <span
                    className={`priority ${(task.priority || "medium").toLowerCase()}`}
                  >
                    {task.priority}
                  </span>
                  <h3>
                    <button
                      type="button"
                      className="task-title"
                      onClick={() => setOpenId(task.id)}
                    >
                      {task.title}
                    </button>
                  </h3>
                  <p className="task-project-name">
                    {projectName(task.projectId)}
                  </p>
                  <div className="task-meta">
                    <Avatar id={task.assigneeId} />
                    <small>▦ {formatDate(task.deadline)}</small>
                  </div>
                  <TaskActions task={task} {...actionProps} />
                </article>
              ))}
            </section>
          );
        })}
      </div>

      {openTask && (
        <TaskDetails
          key={openTask.id}
          task={openTask}
          projectName={projectName(openTask.projectId)}
          onClose={() => setOpenId(null)}
          onComment={onComment}
          actionProps={actionProps}
        />
      )}
    </>
  );
}

function TaskDetails({ task, projectName, onClose, onComment, actionProps }) {
  const [text, setText] = useState("");
  const { role, memberId } = actionProps;
  const comments = task.comments || [];
  const reviewHistory = task.reviewHistory || [];
  const canComment =
    (role === "Employee" && task.assigneeId === memberId) ||
    (role === "Team Leader" && task.status === "in_review");

  function handleSubmit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    onComment(task.id, text.trim());
    setText("");
  }

  return (
    <div className="task-overlay" onClick={onClose}>
      <div
        className="task-modal task-details-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="task-close"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
        <span
          className={`priority ${(task.priority || "medium").toLowerCase()}`}
        >
          {task.priority}
        </span>
        <h2>{task.title}</h2>
        <p className="task-details-description">
          {task.description || "No description"}
        </p>

        <dl>
          <dt>Project</dt>
          <dd>{projectName}</dd>
          <dt>Assigned to</dt>
          <dd>{memberById(task.assigneeId)?.name || "Unassigned"}</dd>
          <dt>Deadline</dt>
          <dd>{formatDate(task.deadline)}</dd>
          <dt>Status</dt>
          <dd>{COLUMNS.find((column) => column.id === task.status)?.title}</dd>
        </dl>

        {reviewHistory.length > 0 && (
          <section className="task-feedback-section">
            <h4>Review feedback</h4>
            {[...reviewHistory].reverse().map((entry, index) => (
              <div
                className={`task-feedback ${entry.resolved ? "is-resolved" : ""}`}
                key={`${entry.createdAt || index}-${index}`}
              >
                <div className="task-feedback-heading">
                  <strong>Changes requested</strong>
                  <span>
                    {entry.resolved ? "Addressed" : "Needs attention"}
                  </span>
                </div>
                <p>{entry.reason}</p>
                <small>
                  {entry.author || "Team Leader"}
                  {entry.createdAt
                    ? ` · ${new Date(entry.createdAt).toLocaleDateString()}`
                    : ""}
                </small>
              </div>
            ))}
          </section>
        )}

        <section className="task-comments-section">
          <h4>Comments</h4>
          {comments.length === 0 && (
            <p className="task-muted">No comments yet.</p>
          )}
          {comments.map((comment, index) => (
            <p key={index} className="comment">
              <strong>{comment.author}:</strong> {comment.text}
            </p>
          ))}
        </section>

        {canComment && (
          <form className="comment-form" onSubmit={handleSubmit}>
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Add a comment"
              aria-label="Add a comment"
            />
            <button
              type="submit"
              className="task-button"
              disabled={!text.trim()}
            >
              Add
            </button>
          </form>
        )}
        <TaskActions task={task} {...actionProps} />
      </div>
    </div>
  );
}

export function CreateTaskModal({ projects, onClose, onSave }) {
  const employeesOf = (projectId) =>
    (
      projects.find((project) => project.id === projectId)?.members || []
    ).filter((id) => !LEADERS.includes(id));

  const [form, setForm] = useState({
    title: "",
    description: "",
    projectId: projects[0]?.id || "",
    assigneeId: employeesOf(projects[0]?.id)[0] || "",
    priority: "Medium",
    deadline: "",
  });

  const employees = employeesOf(form.projectId);
  const set = (field) => (event) =>
    setForm((previous) => ({ ...previous, [field]: event.target.value }));

  function changeProject(event) {
    const projectId = event.target.value;
    setForm((previous) => ({
      ...previous,
      projectId,
      assigneeId: employeesOf(projectId)[0] || "",
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.assigneeId || !form.deadline) return;
    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
    });
  }

  return (
    <div className="task-overlay" onClick={onClose}>
      <form
        className="task-modal task-create-modal"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          className="task-close"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
        <span className="task-modal-eyebrow">Work assignment</span>
        <h2>Assign a new task</h2>
        <label>
          Task title
          <input
            value={form.title}
            onChange={set("title")}
            required
            maxLength={100}
          />
        </label>
        <label>
          Description
          <textarea
            rows="3"
            value={form.description}
            onChange={set("description")}
          />
        </label>
        <label>
          Assigned project
          <select value={form.projectId} onChange={changeProject} required>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Employee
          <select
            value={form.assigneeId}
            onChange={set("assigneeId")}
            required
            disabled={employees.length === 0}
          >
            {employees.map((id) => (
              <option key={id} value={id}>
                {memberById(id)?.name || id}
              </option>
            ))}
          </select>
        </label>
        {employees.length === 0 && (
          <p className="task-field-hint">
            This project has no employees available for assignment.
          </p>
        )}
        <label>
          Priority
          <select value={form.priority} onChange={set("priority")}>
            {PRIORITIES.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </select>
        </label>
        <label>
          Deadline
          <input
            type="date"
            value={form.deadline}
            onChange={set("deadline")}
            required
          />
        </label>
        <div className="task-modal-actions">
          <button type="button" className="task-button-plain" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="task-button"
            disabled={!form.title.trim() || !form.assigneeId || !form.deadline}
          >
            Assign task
          </button>
        </div>
      </form>
    </div>
  );
}

export default TasksBoard;
