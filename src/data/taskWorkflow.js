import {
  assignableEmployees,
  canComment,
  canMove,
  loadProjects,
  loadTasks,
  nextTaskId,
  saveTasks,
} from "./tasks";
import { addNotification } from "./notifications";
import { getTeam } from "./team";

/*
 * Every task change goes through these functions (the UI only calls them).
 * They re-read the latest data, check the permission rules, save, and create the
 * notifications - so a hidden or disabled button is never the only protection.
 *
 * actor = { role, memberId, name }
 * Each function returns { ok: true, task, message } or { ok: false, error }.
 */

const fail = (error) => ({ ok: false, error });
const DENIED = "You are not allowed to perform this action.";

function findTask(tasks, id) {
  return tasks.find((task) => task.id === id) || null;
}

function replaceTask(tasks, updated) {
  return tasks.map((task) => (task.id === updated.id ? updated : task));
}

function newComment(actor, text, kind = "comment") {
  return {
    id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    authorId: actor.memberId,
    authorName: actor.name,
    authorRole: actor.role,
    text,
    kind,
    createdAt: new Date().toISOString(),
  };
}

function snippet(text, max = 140) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

function notifyBase(actor, task) {
  return { taskId: task.id, senderId: actor.memberId, senderName: actor.name };
}

// ---------------------------------------------------------------- create / assign

export function createTask(actor, data) {
  if (actor.role !== "Team Leader" || !actor.memberId) return fail(DENIED);

  const projects = loadProjects();
  const project = projects.find((p) => p.id === data.projectId);
  if (!project) return fail("Please choose a project.");
  if (project.leader !== actor.memberId) {
    return fail("You can only assign tasks inside projects you lead.");
  }
  if (!assignableEmployees(project).some((m) => m.id === data.assigneeId)) {
    return fail("Please choose an employee who belongs to this project.");
  }
  const title = String(data.title || "").trim();
  if (!title) return fail("Please enter a task title.");

  const task = {
    id: nextTaskId(),
    title,
    description: String(data.description || "").trim(),
    projectId: project.id,
    assigneeId: data.assigneeId,
    priority: data.priority || "Medium",
    deadline: data.deadline || "",
    status: "todo", // always starts as To Do
    createdById: actor.memberId,
    createdAt: new Date().toISOString(),
    comments: [],
    reviewHistory: [],
  };
  saveTasks([...loadTasks(), task]);

  addNotification({
    ...notifyBase(actor, task),
    recipientId: task.assigneeId,
    type: "assignment",
    title: "New task assigned",
    message: `${actor.name} assigned you "${task.title}".`,
    dedupeKey: `assigned:${task.id}`,
  });
  return { ok: true, task, message: "Task assigned successfully." };
}

// ---------------------------------------------------------------- employee actions

export function startTask(actor, taskId) {
  const tasks = loadTasks();
  const task = findTask(tasks, taskId);
  if (!task || !canMove(task, "in_progress", actor.role, actor.memberId)) {
    return fail(DENIED);
  }
  // Starting from To Do only. (Returning from In Review is the leader's request-changes.)
  if (task.status !== "todo") return fail(DENIED);

  const updated = { ...task, status: "in_progress", startedAt: new Date().toISOString() };
  saveTasks(replaceTask(tasks, updated));

  const leaderId = loadProjects().find((p) => p.id === task.projectId)?.leader;
  addNotification({
    ...notifyBase(actor, task),
    recipientId: leaderId,
    type: "assignment",
    title: "Task started",
    message: `${actor.name} started "${task.title}".`,
    dedupeKey: `started:${task.id}:${updated.startedAt}`,
  });
  return { ok: true, task: updated, message: "Task started successfully." };
}

export function submitForReview(actor, taskId) {
  const tasks = loadTasks();
  const task = findTask(tasks, taskId);
  if (!task || !canMove(task, "in_review", actor.role, actor.memberId)) {
    return fail(DENIED);
  }

  const resubmitted = task.reviewHistory.some((entry) => entry.type === "changes_requested");
  const submittedAt = new Date().toISOString();
  const updated = {
    ...task,
    status: "in_review",
    submittedAt,
    // the requested changes are now addressed
    reviewHistory: task.reviewHistory.map((entry) =>
      entry.type === "changes_requested" && !entry.resolved
        ? { ...entry, resolved: true }
        : entry,
    ),
  };
  saveTasks(replaceTask(tasks, updated));

  const leaderId = loadProjects().find((p) => p.id === task.projectId)?.leader;
  addNotification({
    ...notifyBase(actor, task),
    recipientId: leaderId,
    type: "review",
    title: resubmitted ? "Task resubmitted for review" : "Task submitted for review",
    message: resubmitted
      ? `${actor.name} updated and resubmitted "${task.title}" for review.`
      : `${actor.name} submitted "${task.title}" for review.`,
    dedupeKey: `submitted:${task.id}:${submittedAt}`,
  });
  return { ok: true, task: updated, message: "Task submitted to the Team Leader for review." };
}

// ---------------------------------------------------------------- team leader review

// Approve -> Done. The comment is optional.
export function approveTask(actor, taskId, commentText = "") {
  const tasks = loadTasks();
  const task = findTask(tasks, taskId);
  if (!task || !canMove(task, "done", actor.role, actor.memberId)) return fail(DENIED);

  const text = String(commentText || "").trim();
  const comment = text ? newComment(actor, text, "approved") : null;
  const updated = {
    ...task,
    status: "done",
    completedAt: new Date().toISOString(),
    comments: comment ? [...task.comments, comment] : task.comments,
  };
  saveTasks(replaceTask(tasks, updated));

  addNotification({
    ...notifyBase(actor, task),
    recipientId: task.assigneeId,
    type: "approved",
    title: "Task approved",
    message: text
      ? `${actor.name} approved "${task.title}": ${snippet(text)}`
      : `${actor.name} approved "${task.title}".`,
    commentId: comment?.id || null,
    dedupeKey: `approved:${task.id}:${updated.completedAt}`,
  });
  return { ok: true, task: updated, message: "Task approved and completed." };
}

// Request changes -> back to In Progress. A reason is required.
export function requestChanges(actor, taskId, reason) {
  const tasks = loadTasks();
  const task = findTask(tasks, taskId);
  if (!task || !canMove(task, "in_progress", actor.role, actor.memberId)) {
    return fail(DENIED);
  }
  // From In Review only (canMove already allows Team Leader moves just from In Review)
  if (task.status !== "in_review") return fail(DENIED);

  const text = String(reason || "").trim();
  if (text.length < 5) return fail("Please explain what needs to be changed.");

  const comment = newComment(actor, text, "changes_requested");
  const updated = {
    ...task,
    status: "in_progress",
    comments: [...task.comments, comment],
    reviewHistory: [
      ...task.reviewHistory,
      {
        type: "changes_requested",
        reason: text,
        author: actor.name,
        authorId: actor.memberId,
        commentId: comment.id,
        createdAt: comment.createdAt,
        resolved: false,
      },
    ],
  };
  saveTasks(replaceTask(tasks, updated));

  addNotification({
    ...notifyBase(actor, task),
    recipientId: task.assigneeId,
    type: "changes",
    title: "Changes requested",
    message: `${actor.name} asked for changes on "${task.title}": ${snippet(text)}`,
    commentId: comment.id,
    dedupeKey: `changes:${task.id}:${comment.id}`,
  });
  return { ok: true, task: updated, message: "Feedback sent. The task is back with the employee." };
}

// ---------------------------------------------------------------- comments

// Assignee + the project's Team Leader, on tasks that are not Done yet.
export function addComment(actor, taskId, rawText) {
  const tasks = loadTasks();
  const task = findTask(tasks, taskId);
  if (!task || !canComment(task, actor.role, actor.memberId)) return fail(DENIED);

  const text = String(rawText || "").trim();
  if (!text) return fail("Please write a comment first.");

  const comment = newComment(actor, text);
  const updated = { ...task, comments: [...task.comments, comment] };
  saveTasks(replaceTask(tasks, updated));

  const leaderId = loadProjects().find((p) => p.id === task.projectId)?.leader;
  const isEmployee = actor.role === "Employee";
  const recipientId = isEmployee ? leaderId : task.assigneeId;
  const base = notifyBase(actor, task);

  // An employee writing after the leader asked for changes is "replying to feedback".
  const repliesToFeedback =
    isEmployee && task.reviewHistory.some((entry) => entry.type === "changes_requested" && !entry.resolved);

  // @FirstName mentions: only the two people on the task can be mentioned, and a person who is
  // mentioned gets ONE notification (the mention), not a mention plus a comment notification.
  const participants = [leaderId, task.assigneeId].filter(Boolean);
  const mentioned = new Set();
  for (const member of getTeam()) {
    if (member.id === actor.memberId || !participants.includes(member.id)) continue;
    const first = member.name.split(" ")[0];
    if (new RegExp(`@${first}\\b`, "i").test(text)) mentioned.add(member.id);
  }

  for (const id of mentioned) {
    addNotification({
      ...base,
      recipientId: id,
      type: "mention",
      title: "You were mentioned",
      message: `${actor.name} mentioned you on "${task.title}".`,
      commentId: comment.id,
      dedupeKey: `mention:${comment.id}`,
    });
  }
  if (!mentioned.has(recipientId)) {
    addNotification({
      ...base,
      recipientId,
      type: "comment",
      title: repliesToFeedback ? "Reply to your feedback" : "New comment",
      message: repliesToFeedback
        ? `${actor.name} replied to your feedback on "${task.title}": ${snippet(text)}`
        : `${actor.name} commented on "${task.title}": ${snippet(text)}`,
      commentId: comment.id,
      dedupeKey: `comment:${comment.id}`,
    });
  }
  return { ok: true, task: updated, comment, message: "Comment added." };
}
