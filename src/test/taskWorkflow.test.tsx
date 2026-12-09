import { beforeEach, describe, expect, it } from 'vitest';
import { addComment, approveTask, createTask, requestChanges, startTask, submitForReview } from '../data/taskWorkflow.js';
import { loadTasks, visibleTasksFor, loadProjects } from '../data/tasks.js';
import { notificationsFor } from '../data/notifications.js';

const maya = { role: 'Team Leader', memberId: 'maya', name: 'Maya Chen' };
const daniel = { role: 'Employee', memberId: 'daniel', name: 'Daniel Park' };
const omar = { role: 'Employee', memberId: 'omar', name: 'Omar Haddad' };

beforeEach(() => localStorage.clear());

function assign() {
  const r = createTask(maya, { title: 'Auth fix', projectId: 'p1', assigneeId: 'daniel', priority: 'High', deadline: '2026-12-30' });
  expect(r.ok).toBe(true);
  return r.task.id as string;
}

describe('task workflow, permissions and notifications', () => {
  it('only assigns project employees inside projects the leader leads, starting at To Do', () => {
    expect(createTask(maya, { title: 'x', projectId: 'p1', assigneeId: 'omar' }).ok).toBe(false);
    expect(createTask(maya, { title: 'x', projectId: 'p2', assigneeId: 'omar' }).ok).toBe(false);
    expect(createTask(daniel, { title: 'x', projectId: 'p1', assigneeId: 'daniel' }).ok).toBe(false);
    const id = assign();
    expect(loadTasks().find((t) => t.id === id)?.status).toBe('todo');
    expect(notificationsFor('daniel').some((n) => n.taskId === id && n.type === 'assignment')).toBe(true);
  });

  it('employees see only their own tasks', () => {
    assign();
    const mine = visibleTasksFor(loadTasks(), loadProjects(), 'Employee', 'omar');
    expect(mine.every((t) => t.assigneeId === 'omar')).toBe(true);
  });

  it('the leader cannot start or move a task; the employee cannot approve', () => {
    const id = assign();
    expect(startTask(maya, id).ok).toBe(false);
    expect(startTask(omar, id).ok).toBe(false);
    expect(startTask(daniel, id).ok).toBe(true);
    expect(approveTask(maya, id).ok).toBe(false);
    expect(approveTask(daniel, id).ok).toBe(false);
    expect(requestChanges(maya, id, 'not allowed yet').ok).toBe(false);
  });

  it('runs the full review loop with notifications, comments and a read-only Done', () => {
    const id = assign();
    startTask(daniel, id);
    expect(addComment(daniel, id, 'question').ok).toBe(true);
    expect(notificationsFor('maya').some((n) => n.type === 'comment')).toBe(true);
    expect(submitForReview(daniel, id).ok).toBe(true);
    expect(notificationsFor('maya').some((n) => n.type === 'review' && n.taskId === id)).toBe(true);
    expect(requestChanges(maya, id, 'please fix expiry').ok).toBe(true);
    expect(notificationsFor('daniel').some((n) => n.type === 'changes' && n.message.includes('expiry'))).toBe(true);
    expect(submitForReview(daniel, id).ok).toBe(true);
    expect(approveTask(maya, id, 'Great').ok).toBe(true);
    expect(notificationsFor('daniel').some((n) => n.type === 'approved')).toBe(true);
    expect(addComment(daniel, id, 'late').ok).toBe(false);
    expect(startTask(daniel, id).ok).toBe(false);
    expect(loadTasks().find((t) => t.id === id)?.comments.length).toBe(4);
  });
});
