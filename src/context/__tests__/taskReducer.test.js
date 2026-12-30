import { describe, expect, it } from 'vitest';
import { taskReducer } from '../TaskContext.jsx';

const BASE_TASK = {
  id: 'task-1',
  title: 'Initial task',
  description: 'Description',
  assignedTo: 'user-alex',
  priority: 'Medium',
  dueDate: '2026-12-30',
  status: 'Pending',
  createdAt: '2026-12-28T10:00:00.000Z',
  updatedAt: '2026-12-28T10:00:00.000Z',
  comments: [],
};

describe('taskReducer', () => {
  it('handles create, update, status change, comment, delete, and replace actions', () => {
    const created = taskReducer([], { type: 'CREATE_TASK', payload: BASE_TASK });
    expect(created).toHaveLength(1);

    const updated = taskReducer(created, {
      type: 'UPDATE_TASK',
      payload: {
        taskId: 'task-1',
        updates: { title: '  Updated title  ', priority: 'High' },
        updatedAt: '2026-12-28T11:00:00.000Z',
      },
    });
    expect(updated[0].title).toBe('Updated title');
    expect(updated[0].priority).toBe('High');

    const statusChanged = taskReducer(updated, {
      type: 'UPDATE_STATUS',
      payload: {
        taskId: 'task-1',
        status: 'In Progress',
        updatedAt: '2026-12-28T12:00:00.000Z',
      },
    });
    expect(statusChanged[0].status).toBe('In Progress');

    const comment = {
      id: 'c-1',
      authorId: 'user-alex',
      authorName: 'Alex Rivera',
      authorRole: 'User',
      message: 'Working on this now.',
      createdAt: '2026-12-28T13:00:00.000Z',
    };
    const commented = taskReducer(statusChanged, {
      type: 'ADD_COMMENT',
      payload: { taskId: 'task-1', comment },
    });
    expect(commented[0].comments).toEqual([comment]);
    expect(commented[0].updatedAt).toBe(comment.createdAt);

    const deleted = taskReducer(commented, {
      type: 'DELETE_TASK',
      payload: { taskId: 'task-1' },
    });
    expect(deleted).toHaveLength(0);

    const replaced = taskReducer(deleted, {
      type: 'REPLACE_TASKS',
      payload: [BASE_TASK],
    });
    expect(replaced).toEqual([BASE_TASK]);
  });
});
