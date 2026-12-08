import { INITIAL_PROJECTS, TEAM } from "./projects";
import { CHANGE_EVENT } from "../hooks/useLiveData";
import { recordActivity } from "../features/admin-dashboard/data/activityStore";

export const COLUMNS = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "in_review", title: "In Review" },
  { id: "done", title: "Done" },
];

export const PRIORITIES = ["High", "Medium", "Low"];

export const INITIAL_TASKS = [
  {
    id: "task-1",
    title: "Offline mode sync",
    description:
      "Save changes locally and sync them when the connection returns.",
    projectId: "p1",
    assigneeId: "daniel",
    priority: "High",
    deadline: "2026-12-15",
    status: "todo",
    comments: [],
    feedback: [],
  },
  {
    id: "task-2",
    title: "Rate limiting review",
    description: "Check the gateway limits and document them.",
    projectId: "p7",
    assigneeId: "omar",
    priority: "Medium",
    deadline: "2026-12-10",
    status: "in_progress",
    comments: [],
    feedback: [],
  },
  {
    id: "task-3",
    title: "Onboarding test cases",
    description: "Write test cases for the new onboarding flow.",
    projectId: "p1",
    assigneeId: "leo",
    priority: "Low",
    deadline: "2026-12-20",
    status: "in_review",
    comments: [],
    feedback: [],
  },
];

const TASKS_STORAGE_KEY = "worksphereTasks";
const PROJECTS_STORAGE_KEY = "worksphereProjects";

const STATUS_LABELS = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done",
};

export function loadTasks() {
  try {
    const saved = localStorage.getItem(TASKS_STORAGE_KEY);
    if (saved === null) return INITIAL_TASKS;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

export function saveTasks(tasks) {
  const prevRaw = localStorage.getItem(TASKS_STORAGE_KEY);
  let prev = null;
  try {
    const parsed = prevRaw ? JSON.parse(prevRaw) : null;
    if (Array.isArray(parsed)) prev = parsed;
  } catch {
    prev = null;
  }

  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  window.dispatchEvent(new Event(CHANGE_EVENT));

  if (!prev) return;

  const prevMap = new Map(prev.map((t) => [t.id, t]));
  const nextMap = new Map(tasks.map((t) => [t.id, t]));
  const actorName = (id) => TEAM.find((m) => m.id === id)?.name || "Team member";

  for (const task of tasks) {
    const old = prevMap.get(task.id);
    if (!old) {
      recordActivity({
        actor: actorName(task.assigneeId),
        type: "task_updated",
        description: "was assigned task",
        target: task.title,
      });
    } else if (old.status !== task.status) {
      recordActivity({
        actor: actorName(task.assigneeId),
        type: task.status === "done" ? "task_completed" : "task_updated",
        description:
          task.status === "done"
            ? "completed task"
            : `moved to ${STATUS_LABELS[task.status] || task.status}:`,
        target: task.title,
      });
    }
  }

  for (const old of prev) {
    if (!nextMap.has(old.id)) {
      recordActivity({
        actor: actorName(old.assigneeId),
        type: "task_updated",
        description: "removed task",
        target: old.title,
      });
    }
  }
}

export function loadProjects() {
  try {
    const saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (saved === null) return INITIAL_PROJECTS;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : INITIAL_PROJECTS;
  } catch {
    return INITIAL_PROJECTS;
  }
}

export function findMember(user) {
  if (!user) return null;

  if (user.memberId) {
    const byId = TEAM.find((member) => member.id === user.memberId);
    if (byId) return byId;
  }

  const name = (user.name || "").trim().toLowerCase();
  const email = (user.email || "").trim().toLowerCase();

  return (
    TEAM.find((member) => member.name.trim().toLowerCase() === name) ||
    TEAM.find(
      (member) => member.email && member.email.toLowerCase() === email,
    ) ||
    null
  );
}

export function nextTaskId(tasks) {
  return `task-${Date.now()}`;
}

export function canMove(task, nextStatus, role, memberId) {
  if (!task) return false;

  if (role === "Employee") {
    if (!memberId || task.assigneeId !== memberId) {
      return false;
    }

    return (
      (task.status === "todo" && nextStatus === "in_progress") ||
      (task.status === "in_progress" && nextStatus === "in_review")
    );
  }

  if (role === "Team Leader") {
    const project = loadProjects().find((p) => p.id === task.projectId);

    if (!project || project.leader !== memberId) {
      return false;
    }

    return (
      task.status === "in_review" &&
      (nextStatus === "done" || nextStatus === "in_progress")
    );
  }

  return false;
}
