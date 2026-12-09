import { useEffect, useRef, useState } from "react";
import {
  COLUMNS,
  PRIORITIES,
  assignableEmployees,
  canComment,
} from "../data/tasks";
import { memberById } from "../data/team";
import "../styles/tasksBoard.css";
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
const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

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

  // Done is final: nobody can change it any more.
  if (task.status === "done") {
    return <span className="task-note">Completed · read-only</span>;
  }

  if (role === "Team Leader") {
    if (task.status === "in_review") return renderReviewActions?.(task) ?? null;
    // The leader follows progress but never starts or moves the task.
    return (
      <span className="task-note">
        {task.status === "todo"
          ? "Waiting for the employee to start"
          : "Employee is working on this"}
      </span>
    );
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
  requestedTaskId = null,
  requestedSection = null,
  onCloseTask,
}) {
  const [openId, setOpenId] = useState(null);
  // a task opened from a notification / dashboard link (?task=...) behaves like a clicked card
  const openTask = tasks.find((task) => task.id === (openId || requestedTaskId));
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
          onClose={() => {
            setOpenId(null);
            onCloseTask?.();
          }}
          onComment={onComment}
          actionProps={actionProps}
          focusComments={
            requestedSection === "comments" && openTask.id === requestedTaskId
          }
        />
      )}
    </>
  );
}

function CommentAuthorAvatar({ comment }) {
  const member = memberById(comment.authorId);
  return (
    <span
      className="task-avatar"
      style={{ background: member?.color || "#8b7be8" }}
      title={comment.authorName}
    >
      {initialsOf(comment.authorName)}
    </span>
  );
}

function TaskDetails({
  task,
  projectName,
  onClose,
  onComment,
  actionProps,
  focusComments,
}) {
  const [text, setText] = useState("");
  const commentsRef = useRef(null);
  const { role, memberId } = actionProps;
  const comments = task.comments || [];
  const reviewHistory = task.reviewHistory || [];
  const mayComment = canComment(task, role, memberId);
  // feedback saved before comments were linked to reviews is still shown in its own list
  const legacyFeedback = reviewHistory.filter((entry) => !entry.commentId);

  useEffect(() => {
    if (focusComments && commentsRef.current?.scrollIntoView) {
      commentsRef.current.scrollIntoView({ block: "start" });
    }
  }, [focusComments, task.id]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    if (onComment(task.id, text.trim()) !== false) setText("");
  }

  const feedbackFor = (comment) =>
    reviewHistory.find((entry) => entry.commentId === comment.id);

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

        {legacyFeedback.length > 0 && (
          <section className="task-feedback-section">
            <h4>Review feedback</h4>
            {[...legacyFeedback].reverse().map((entry, index) => (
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
                  {entry.createdAt ? ` · ${formatDateTime(entry.createdAt)}` : ""}
                </small>
              </div>
            ))}
          </section>
        )}

        <section className="task-comments-section" ref={commentsRef}>
          <h4>
            Comments <span className="task-comment-count">{comments.length}</span>
          </h4>
          {comments.length === 0 && (
            <p className="task-muted">No comments yet.</p>
          )}
          {comments.map((comment) => {
            const feedback = feedbackFor(comment);
            return (
              <div
                key={comment.id}
                className={`task-comment-item kind-${comment.kind}`}
              >
                <CommentAuthorAvatar comment={comment} />
                <div className="task-comment-body">
                  <div className="task-comment-head">
                    <strong>{comment.authorName}</strong>
                    {comment.authorRole && (
                      <span className="task-comment-role">
                        {comment.authorRole}
                      </span>
                    )}
                    {comment.kind === "changes_requested" && (
                      <span className="task-comment-tag changes">
                        Changes requested
                        {feedback ? (feedback.resolved ? " · Addressed" : " · Needs attention") : ""}
                      </span>
                    )}
                    {comment.kind === "approved" && (
                      <span className="task-comment-tag approved">Approved</span>
                    )}
                    <small>{formatDateTime(comment.createdAt)}</small>
                  </div>
                  <p>{comment.text}</p>
                </div>
              </div>
            );
          })}
        </section>

        {mayComment && (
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
        {!mayComment && task.status === "done" && (
          <p className="task-muted">
            This task is done and read-only, so no new comments can be added.
          </p>
        )}
        {!mayComment && task.status !== "done" && role === "Admin" && (
          <p className="task-muted">Admins can read comments but not write them.</p>
        )}
        <TaskActions task={task} {...actionProps} />
      </div>
    </div>
  );
}

export function CreateTaskModal({ projects, onClose, onSave }) {
  // Only employees who are members of the selected project can be assigned.
  const employeesOf = (projectId) =>
    assignableEmployees(
      projects.find((project) => project.id === projectId),
    ).map((member) => member.id);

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
            {projects.length === 0
              ? "You do not lead any project yet. Create a project first."
              : "This project has no employees available for assignment."}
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
