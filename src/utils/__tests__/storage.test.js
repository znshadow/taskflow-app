import { describe, expect, it } from 'vitest';
import { STORAGE_VERSION } from '../../constants/taskConstants.js';
import {
  createEnvelope,
  migrateSessionPayload,
  migrateTasksPayload,
  migrateUsersPayload,
  parseSessionStorageEvent,
  parseTasksStorageEvent,
  sanitizeComment,
  sanitizeTask,
} from '../storage.js';

describe('storage validation and migration', () => {
  it('sanitizes malformed tasks and nested comments safely', () => {
    expect(sanitizeTask(null)).toBeNull();
    expect(sanitizeTask({ id: '', title: 'No ID' })).toBeNull();
    expect(sanitizeTask({ id: 'task-1', title: '   ' })).toBeNull();

    const cleaned = sanitizeTask({
      id: 'task-99',
      title: '  Fix bug  ',
      description: 123,
      priority: 'Urgent',
      status: 'Unknown',
      dueDate: 'not-a-date',
      comments: [
        null,
        { message: '   ' },
        {
          id: 'c-1',
          authorId: 'user-alex',
          authorName: 'Alex',
          authorRole: 'SuperAdmin',
          message: 'Valid reply',
          createdAt: 'bad-timestamp',
        },
      ],
    });

    expect(cleaned).not.toBeNull();
    expect(cleaned.title).toBe('Fix bug');
    expect(cleaned.description).toBe('');
    expect(cleaned.priority).toBe('Medium');
    expect(cleaned.status).toBe('Pending');
    expect(cleaned.dueDate).toBe('');
    expect(cleaned.comments).toHaveLength(1);
    expect(cleaned.comments[0].authorRole).toBe('User');
    expect(Number.isNaN(Date.parse(cleaned.comments[0].createdAt))).toBe(false);
  });

  it('drops invalid comments cleanly', () => {
    expect(sanitizeComment(undefined)).toBeNull();
    expect(sanitizeComment({ message: '' })).toBeNull();
    expect(sanitizeComment({ authorName: 'Sam' })).toBeNull();
  });

  it('migrates legacy v0 unversioned task arrays into current version', () => {
    const legacy = [
      { id: 't1', title: 'Legacy task', status: 'Pending', priority: 'High' },
      { bad: true },
    ];

    const result = migrateTasksPayload(legacy);
    expect(result.valid).toBe(true);
    expect(result.migrated).toBe(true);
    expect(result.tasks).toHaveLength(1);
    expect(result.tasks[0].id).toBe('t1');
  });

  it('accepts current versioned task envelopes without marking migrated', () => {
    const envelope = createEnvelope([
      { id: 't1', title: 'Current task', status: 'In Progress', priority: 'Low' },
    ]);

    const result = migrateTasksPayload(envelope);
    expect(envelope.version).toBe(STORAGE_VERSION);
    expect(result.valid).toBe(true);
    expect(result.migrated).toBe(false);
    expect(result.tasks).toHaveLength(1);
  });

  it('rejects invalid shapes and future incompatible task versions', () => {
    expect(migrateTasksPayload('corrupted').valid).toBe(false);
    expect(migrateTasksPayload({ version: STORAGE_VERSION + 5, data: [] }).valid).toBe(false);
  });

  it('migrates users and rejects empty/corrupted user lists', () => {
    const legacyUsers = [
      { id: 'u1', name: 'Admin', email: 'admin@example.com', role: 'Admin' },
      { id: 'u1', name: 'Duplicate', email: 'dup@example.com', role: 'User' },
      { name: 'Missing id and email' },
    ];

    const result = migrateUsersPayload(legacyUsers);
    expect(result.valid).toBe(true);
    expect(result.migrated).toBe(true);
    expect(result.users).toHaveLength(1);

    expect(migrateUsersPayload([]).valid).toBe(false);
  });

  it('migrates session values and parses cross-tab storage events', () => {
    expect(migrateSessionPayload('user-alex')).toEqual({
      sessionId: 'user-alex',
      migrated: true,
    });
    expect(migrateSessionPayload(createEnvelope('user-sam'))).toEqual({
      sessionId: 'user-sam',
      migrated: false,
    });

    const eventTasks = JSON.stringify(createEnvelope([{ id: 't1', title: 'Synced task' }]));
    expect(parseTasksStorageEvent(eventTasks)).toHaveLength(1);
    expect(parseTasksStorageEvent('{not json')).toBeNull();

    const eventSession = JSON.stringify(createEnvelope('user-admin'));
    expect(parseSessionStorageEvent(eventSession)).toBe('user-admin');
    expect(parseSessionStorageEvent(null)).toBeNull();
  });
});
