import { INITIAL_PROJECTS } from "./projects";
import { getTeam, memberById, memberByName } from "./team";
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

// Allowed status moves. Everything else is rejected by canMove(), whatever the UI shows.
export const TRANSITIONS = {
  todo: ["in_progress"],
  in_progress: ["in_review"],
  in_review: ["done", "in_progress"], // in_progress = Team Leader requested changes
  done: [],
};

// Older stored comments were { author, text, createdAt }. Give every comment an id, author id and role
// WITHOUT changing or dropping what was written, so history stays intact.
function normalizeComment(comment, taskId, index) {
  if (typeof comment === "string") comment = { text: comment };
  if (!comment || typeof comment !== "object") return null;
  const authorName = comment.authorName || comment.author || "Unknown";
  const knownMember = comment.authorId
    ? memberById(comment.authorId)
    : memberByName(authorName);
  return {
    ...comment,
    id: comment.id || `c-${taskId}-${index}`,
    text: String(comment.text ?? ""),
    authorId: comment.authorId || knownMember?.id || null,
    authorName: knownMember?.name || authorName,
    authorRole: comment.authorRole || knownMember?.role || null,
    kind: comment.kind || "comment", // comment | changes_requested | approved
    createdAt: comment.createdAt || new Date(0).toISOString(),
  };
}

export function normalizeTask(task) {
  if (!task || typeof task !== "object") return null;
  const comments = (Array.isArray(task.comments) ? task.comments : [])
    .map((comment, index) => normalizeComment(comment, task.id, index))
    .filter(Boolean);
  return {
    ...task,
    comments,
    reviewHistory: Array.isArray(task.reviewHistory) ? task.reviewHistory : [],
  };
}

export function loadTasks() {
  try {
    const saved = localStorage.getItem(TASKS_STORAGE_KEY);
    const source =
      saved === null
        ? INITIAL_TASKS
        : Array.isArray(JSON.parse(saved))
          ? JSON.parse(saved)
          : INITIAL_TASKS;
    return source.map(normalizeTask).filter(Boolean);
  } catch {
    return INITIAL_TASKS.map(normalizeTask).filter(Boolean);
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
  const actorName = (id) => memberById(id)?.name || "Team member";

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

// Projects stored before departments existed get the department of their leader.
// Nothing is removed: ids, members and leader stay exactly as saved.
function normalizeProject(project) {
  if (!project || typeof project !== "object") return null;
  return {
    ...project,
    members: Array.isArray(project.members) ? project.members : [],
    department: project.department || memberById(project.leader)?.department || "",
  };
}

export function loadProjects() {
  try {
    const saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
    const parsed = saved === null ? INITIAL_PROJECTS : JSON.parse(saved);
    const list = Array.isArray(parsed) ? parsed : INITIAL_PROJECTS;
    return list.map(normalizeProject).filter(Boolean);
  } catch {
    return INITIAL_PROJECTS.map(normalizeProject);
  }
}

export function findMember(user) {
  if (!user) return null;

  if (user.memberId) {
    const byId = memberById(user.memberId);
    if (byId) return byId;
  }

  const name = (user.name || "").trim().toLowerCase();
  const email = (user.email || "").trim().toLowerCase();

  return (
    getTeam().find((member) => member.name.trim().toLowerCase() === name) ||
    getTeam().find(
      (member) => member.email && member.email.toLowerCase() === email,
    ) ||
    null
  );
}

export function nextTaskId() {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

// Employees that can be given a task in this project: project members who are Employees
// (the leader and other leaders are never assignees).
export function assignableEmployees(project) {
  if (!project) return [];
  return (project.members || [])
    .map((id) => memberById(id))
    .filter((member) => member && member.role === "Employee");
}

// Which tasks a person may see.
//  Admin        -> everything (read-only)
//  Team Leader  -> tasks of projects they lead + tasks they created
//  Employee     -> only tasks assigned to their own account
export function visibleTasksFor(tasks, projects, role, memberId) {
  if (role === "Admin") return tasks;
  if (!memberId) return [];
  if (role === "Team Leader") {
    return tasks.filter((task) => {
      const project = projects.find((p) => p.id === task.projectId);
      return project?.leader === memberId || task.createdById === memberId;
    });
  }
  if (role === "Employee") {
    return tasks.filter((task) => task.assigneeId === memberId);
  }
  return [];
}

export function isProjectLeader(task, memberId, projects = loadProjects()) {
  const project = projects.find((p) => p.id === task?.projectId);
  return Boolean(project && memberId && project.leader === memberId);
}

// The single rule for every status change (used by the page AND by the workflow functions).
export function canMove(task, nextStatus, role, memberId) {
  if (!task) return false;
  if (!(TRANSITIONS[task.status] || []).includes(nextStatus)) return false;

  if (role === "Employee") {
    if (!memberId || task.assigneeId !== memberId) return false;
    // Start, or submit for review. Never approve / Done.
    return (
      (task.status === "todo" && nextStatus === "in_progress") ||
      (task.status === "in_progress" && nextStatus === "in_review")
    );
  }

  if (role === "Team Leader") {
    // Only the review stage: approve (Done) or request changes (back to In Progress).
    return (
      task.status === "in_review" && isProjectLeader(task, memberId)
    );
  }

  return false; // Admin and unknown roles are read-only
}

// Comments: assignee or the project's leader, and never on a finished (read-only) task.
export function canComment(task, role, memberId) {
  if (!task || !memberId || task.status === "done") return false;
  if (role === "Employee") return task.assigneeId === memberId;
  if (role === "Team Leader") return isProjectLeader(task, memberId);
  return false;
}
