import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import TasksBoard, { CreateTaskModal } from "../components/TasksBoard.jsx";
import useLiveData from "../hooks/useLiveData";
import { getUser } from "../utils/auth";
import {
  findMember,
  loadProjects,
  loadTasks,
  visibleTasksFor,
} from "../data/tasks.js";
import {
  addComment,
  approveTask,
  createTask,
  requestChanges,
  startTask,
  submitForReview,
} from "../data/taskWorkflow.js";

function TasksPage() {
  // Tasks are always read from the shared storage (and refreshed live), so the Team Leader's and
  // the Employee's views can never show different data.
  useLiveData();
  const user = getUser();
  const currentMember = findMember(user);
  const [searchParams, setSearchParams] = useSearchParams();

  const [creating, setCreating] = useState(
    () => new URLSearchParams(window.location.search).get("new") === "1",
  );
  const [review, setReview] = useState(null); // { task, mode: 'approve' | 'changes' }
  const [reviewText, setReviewText] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!user) return <Navigate to="/login" replace />;

  const actor = {
    role: user.role,
    memberId: currentMember?.id || null,
    name: currentMember?.name || user.name || user.role,
  };

  const projects = loadProjects();
  const tasks = loadTasks();
  const visible = visibleTasksFor(tasks, projects, user.role, actor.memberId);

  // /tasks?task=<id> (from a notification or dashboard) opens that task - only if this person may see it
  const openTaskId = searchParams.get("task");
  const openSection = searchParams.get("section");
  const requestedTask = visible.find((task) => task.id === openTaskId) || null;

  function closeTask() {
    const next = new URLSearchParams(searchParams);
    next.delete("task");
    next.delete("section");
    setSearchParams(next, { replace: true });
  }

  function report(result) {
    setMessage(result.ok ? result.message : result.error);
    return result.ok;
  }

  function move(id, status) {
    if (status === "in_progress") report(startTask(actor, id));
    else if (status === "in_review") report(submitForReview(actor, id));
    else setMessage("You are not allowed to perform this action.");
  }

  function handleAddTask(data) {
    if (report(createTask(actor, data))) setCreating(false);
  }

  function handleComment(id, text) {
    const result = addComment(actor, id, text);
    if (!result.ok) setMessage(result.error);
    return result.ok;
  }

  function openReview(task, mode) {
    setReviewText("");
    setReview({ task, mode });
  }

  function submitReview(event) {
    event.preventDefault();
    if (!review) return;
    const result =
      review.mode === "approve"
        ? approveTask(actor, review.task.id, reviewText)
        : requestChanges(actor, review.task.id, reviewText);
    if (report(result)) {
      setReview(null);
      setReviewText("");
    }
  }

  function renderReviewActions(task) {
    return (
      <div className="task-review-actions">
        <button
          type="button"
          className="task-button task-button-approve"
          onClick={(event) => {
            event.stopPropagation();
            openReview(task, "approve");
          }}
        >
          Approve
        </button>
        <button
          type="button"
          className="task-button task-button-secondary"
          onClick={(event) => {
            event.stopPropagation();
            openReview(task, "changes");
          }}
        >
          Request Changes
        </button>
      </div>
    );
  }

  const leaderProjects =
    user.role === "Team Leader"
      ? projects.filter((project) => project.leader === actor.memberId)
      : [];
  const isChanges = review?.mode === "changes";

  return (
    <>
      <main className="tasks-page">
        <header className="tasks-header">
          <div>
            <h1>Move work forward</h1>
            <p>
              {user.role === "Admin"
                ? "All tasks · Read-only view"
                : user.role === "Team Leader"
                  ? "Assign work, follow progress and review submitted tasks"
                  : "The tasks assigned to you"}
              {" · "}
              {user.role}
            </p>
          </div>

          {user.role === "Team Leader" && (
            <button
              type="button"
              className="task-button task-assign-button"
              onClick={() => setCreating(true)}
            >
              + Assign task
            </button>
          )}
        </header>

        <TasksBoard
          tasks={visible}
          projects={projects}
          role={user.role}
          memberId={actor.memberId}
          onMove={move}
          onComment={handleComment}
          renderReviewActions={renderReviewActions}
          requestedTaskId={requestedTask?.id || null}
          requestedSection={openSection}
          onCloseTask={closeTask}
        />

        {creating && (
          <CreateTaskModal
            projects={leaderProjects}
            onClose={() => setCreating(false)}
            onSave={handleAddTask}
          />
        )}

        {review && (
          <div className="task-overlay" onClick={() => setReview(null)}>
            <form
              className="task-modal task-review-modal"
              onClick={(event) => event.stopPropagation()}
              onSubmit={submitReview}
            >
              <button
                type="button"
                className="task-close"
                onClick={() => setReview(null)}
                aria-label="Close"
              >
                ✕
              </button>
              <span className="task-modal-eyebrow">
                {isChanges ? "Review feedback" : "Approve task"}
              </span>
              <h2>{isChanges ? "Request changes" : "Approve this task"}</h2>
              <p className="task-review-task-name">{review.task.title}</p>
              <label htmlFor="review-text">
                {isChanges ? "Reason for changes" : "Comment (optional)"}
              </label>
              <textarea
                id="review-text"
                rows="5"
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
                placeholder={
                  isChanges
                    ? "Explain what needs to be fixed or improved..."
                    : "Add feedback or say why the work was accepted..."
                }
                required={isChanges}
                autoFocus
              />
              <p className="task-field-hint">
                {isChanges
                  ? "Be specific so the employee knows exactly what to update."
                  : "Approving moves the task to Done. It becomes read-only."}
              </p>
              <div className="task-modal-actions">
                <button
                  type="button"
                  className="task-button-plain"
                  onClick={() => setReview(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="task-button"
                  disabled={isChanges && reviewText.trim().length < 5}
                >
                  {isChanges ? "Send feedback" : "Approve task"}
                </button>
              </div>
            </form>
          </div>
        )}

        {message && (
          <div className="task-toast" role="status">
            {message}
          </div>
        )}
      </main>
    </>
  );
}

export default TasksPage;
