import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import TasksBoard, { CreateTaskModal } from "../components/TasksBoard.jsx";
import { getUser } from "../utils/auth";
import { addNotification } from "../data/notifications.js";
import { TEAM } from "../data/projects.js";
import {
  canMove,
  findMember,
  loadProjects,
  loadTasks,
  nextTaskId,
  saveTasks,
} from "../data/tasks.js";

function TasksPage() {
  const user = getUser();
  const currentMember = findMember(user);
  const [onlyMine, setOnlyMine] = useState(false);
  console.log("Logged user:", user);
  console.log("Current member:", currentMember);

  const [tasks, setTasks] = useState(loadTasks);

  const [creating, setCreating] = useState(
    () => new URLSearchParams(window.location.search).get("new") === "1",
  );
  const [requestingChanges, setRequestingChanges] = useState(null);
  const [changeReason, setChangeReason] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!user) return <Navigate to="/login" replace />;

  const projects = loadProjects();

  // Temporary demo behavior: no email/member mapping. Each role sees its role view.
  // Once real accounts are integrated, these lists can be filtered by member/project ownership.
  let visible = [];

  if (user.role === "Admin") {
    visible = tasks;
  } else if (user.role === "Team Leader") {
    visible = tasks.filter((task) => {
      const project = projects.find((p) => p.id === task.projectId);
      return project?.leader === currentMember?.id;
    });
  } else if (user.role === "Employee") {
    visible = tasks.filter((task) => {
      const project = projects.find((p) => p.id === task.projectId);
      return project?.members?.includes(currentMember?.id);
    });
  }

  const shownTasks =
    user.role === "Employee" && onlyMine
      ? visible.filter((task) => task.assigneeId === currentMember?.id)
      : visible;

  console.log(
    "tasks",
    tasks.length,
    "visible",
    visible.length,
    "shown",
    shownTasks.length,
  );

  function move(id, status) {
    const task = tasks.find((item) => item.id === id);
    if (!task || !canMove(task, status, user.role, currentMember?.id)) {
      setMessage("You are not allowed to perform this action.");
      return;
    }

    setTasks((previous) =>
      previous.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, status };
        if (status === "done") {
          updated.completedAt = new Date().toISOString();
        }
        if (user.role === "Employee" && status === "in_review") {
          updated.reviewHistory = (item.reviewHistory || []).map((entry) =>
            entry.type === "changes_requested" && !entry.resolved
              ? { ...entry, resolved: true }
              : entry,
          );
        }
        return updated;
      }),
    );

    // Notifications (kept outside setTasks so they fire once)
    const taskProject = projects.find((p) => p.id === task.projectId);
    const actorName = currentMember?.name || user.name || "An employee";

    if (status === "in_progress" && user.role === "Employee") {
      setMessage("Task started successfully.");
      addNotification({
        recipientId: taskProject?.leader,
        type: "assignment",
        title: "Task started",
        message: `${actorName} started "${task.title}".`,
      });
    } else if (status === "in_review") {
      setMessage("Task submitted to the Team Leader for review.");
      addNotification({
        recipientId: taskProject?.leader,
        type: "review",
        title: "Task submitted for review",
        message: `${actorName} submitted "${task.title}" for review.`,
      });
    } else if (status === "done") {
      setMessage("Task approved and completed.");
      addNotification({
        recipientId: task.assigneeId,
        type: "approved",
        title: "Task approved",
        message: `Your task "${task.title}" was approved.`,
      });
    }
  }

  function addTask(data) {
    if (user.role !== "Team Leader") return;
    const project = projects.find((item) => item.id === data.projectId);
    if (!project || !project.members.includes(data.assigneeId)) {
      setMessage("Please choose an employee who belongs to this project.");
      return;
    }

    setTasks((previous) => [
      ...previous,
      {
        ...data,
        id: nextTaskId(previous),
        status: "todo",
        comments: [],
        reviewHistory: [],
      },
    ]);
    addNotification({
      recipientId: data.assigneeId,
      type: "assignment",
      title: "New task assigned",
      message: `${currentMember?.name || user.name || "Your leader"} assigned you "${data.title}".`,
    });
    setCreating(false);
    setMessage("Task assigned successfully.");
  }

  function addComment(id, text) {
    // "@Daniel ..." in a comment notifies Daniel
    const commentedTask = tasks.find((item) => item.id === id);
    TEAM.forEach((member) => {
      const firstName = member.name.split(" ")[0];
      const mentioned = new RegExp(`@${firstName}\\b`, "i").test(text);
      if (mentioned && commentedTask && member.id !== currentMember?.id) {
        addNotification({
          recipientId: member.id,
          type: "mention",
          title: "You were mentioned",
          message: `${currentMember?.name || user.name || "Someone"} mentioned you on "${commentedTask.title}".`,
        });
      }
    });

    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              comments: [
                ...(task.comments || []),
                {
                  author: user.name || user.role,
                  text,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : task,
      ),
    );
  }

  function submitChangeRequest(event) {
    event.preventDefault();
    const reason = changeReason.trim();
    if (!reason || !requestingChanges) return;

    setTasks((previous) =>
      previous.map((task) =>
        task.id === requestingChanges.id
          ? {
              ...task,
              status: "in_progress",
              reviewHistory: [
                ...(task.reviewHistory || []),
                {
                  type: "changes_requested",
                  reason,
                  author: user.name || "Team Leader",
                  createdAt: new Date().toISOString(),
                  resolved: false,
                },
              ],
            }
          : task,
      ),
    );

    addNotification({
      recipientId: requestingChanges.assigneeId,
      type: "changes",
      title: "Changes requested",
      message: `${currentMember?.name || user.name || "Your leader"} asked for changes on "${requestingChanges.title}".`,
    });

    setRequestingChanges(null);
    setChangeReason("");
    setMessage("Feedback sent. The task is back with the employee.");
  }

  function renderReviewActions(task) {
    return (
      <div className="task-review-actions">
        <button
          type="button"
          className="task-button task-button-approve"
          onClick={(event) => {
            event.stopPropagation();
            move(task.id, "done");
          }}
        >
          Approve
        </button>
        <button
          type="button"
          className="task-button task-button-secondary"
          onClick={(event) => {
            event.stopPropagation();
            setChangeReason("");
            setRequestingChanges(task);
          }}
        >
          Request Changes
        </button>
      </div>
    );
  }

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
                  ? "Review tasks and manage team assignments"
                  : "Your employee task workspace"}
              {" · "}
              {user.role}
            </p>
          </div>

          {user.role === "Employee" && (
            <div className="task-filter" role="group" aria-label="Task filter">
              <button
                type="button"
                className={`task-filter-btn ${!onlyMine ? "is-active" : ""}`}
                onClick={() => setOnlyMine(false)}
              >
                All project tasks
              </button>
              <button
                type="button"
                className={`task-filter-btn ${onlyMine ? "is-active" : ""}`}
                onClick={() => setOnlyMine(true)}
              >
                My tasks
              </button>
            </div>
          )}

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
          tasks={shownTasks}
          projects={projects}
          role={user.role}
          memberId={currentMember?.id}
          onMove={move}
          onComment={addComment}
          renderReviewActions={renderReviewActions}
        />

        {creating && (
          <CreateTaskModal
            projects={projects}
            onClose={() => setCreating(false)}
            onSave={addTask}
          />
        )}

        {requestingChanges && (
          <div
            className="task-overlay"
            onClick={() => setRequestingChanges(null)}
          >
            <form
              className="task-modal task-review-modal"
              onClick={(event) => event.stopPropagation()}
              onSubmit={submitChangeRequest}
            >
              <button
                type="button"
                className="task-close"
                onClick={() => setRequestingChanges(null)}
                aria-label="Close"
              >
                ✕
              </button>
              <span className="task-modal-eyebrow">Review feedback</span>
              <h2>Request changes</h2>
              <p className="task-review-task-name">{requestingChanges.title}</p>
              <label htmlFor="change-reason">Reason for changes</label>
              <textarea
                id="change-reason"
                rows="5"
                value={changeReason}
                onChange={(event) => setChangeReason(event.target.value)}
                placeholder="Explain what needs to be fixed or improved..."
                minLength={5}
                required
                autoFocus
              />
              <p className="task-field-hint">
                Be specific so the employee knows exactly what to update.
              </p>
              <div className="task-modal-actions">
                <button
                  type="button"
                  className="task-button-plain"
                  onClick={() => setRequestingChanges(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="task-button"
                  disabled={changeReason.trim().length < 5}
                >
                  Send feedback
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