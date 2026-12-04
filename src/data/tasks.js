import { INITIAL_PROJECTS, TEAM } from "./projects";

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

export function loadTasks() {
  try {
    const saved = localStorage.getItem(TASKS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

export function saveTasks(tasks) {
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
}

export function loadProjects() {
  try {
    const saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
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
