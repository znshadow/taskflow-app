import { describe, expect, it } from 'vitest';
import {
  computeTaskStats,
  filterTasks,
  formatDueDate,
  formatRelativeDue,
  getInitials,
  isTaskOverdue,
  isValidDateKey,
  sortTasks,
} from '../taskUtils.js';

const TODAY = '2026-12-28';

const SAMPLE_TASKS = [
  {
    id: 't1',
    title: 'Wireframes',
    description: 'Onboarding welcome screens',
    assignedTo: 'user-sam',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-12-26',
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-27T12:00:00.000Z',
    comments: [],
  },
  {
    id: 't2',
    title: 'Navigation',
    description: 'Responsive sidebar',
    assignedTo: 'user-alex',
    priority: 'Low',
    status: 'Completed',
    dueDate: '2026-12-25',
    createdAt: '2026-12-19T10:00:00.000Z',
    updatedAt: '2026-12-28T08:00:00.000Z',
    comments: [],
  },
  {
    id: 't3',
    title: 'Contrast Audit',
    description: 'Check status badges',
    assignedTo: 'user-sam',
    priority: 'Medium',
    status: 'Pending',
    dueDate: '2026-12-30',
    createdAt: '2026-12-21T10:00:00.000Z',
    updatedAt: '2026-12-26T08:00:00.000Z',
    comments: [],
  },
  {
    id: 't4',
    title: 'Missing Date Task',
    description: 'No due date set',
    assignedTo: 'user-alex',
    priority: 'High',
    status: 'On Hold',
    dueDate: '',
    createdAt: '2026-12-22T10:00:00.000Z',
    updatedAt: '2026-12-25T08:00:00.000Z',
    comments: [],
  },
];

describe('taskUtils', () => {
  it('validates YYYY-MM-DD date keys strictly', () => {
    expect(isValidDateKey('2026-12-28')).toBe(true);
    expect(isValidDateKey('2026-02-31')).toBe(false);
    expect(isValidDateKey('28-12-2026')).toBe(false);
    expect(isValidDateKey('')).toBe(false);
    expect(isValidDateKey(null)).toBe(false);
  });

  it('detects overdue tasks excluding completed and invalid dates', () => {
    expect(isTaskOverdue(SAMPLE_TASKS[0], TODAY)).toBe(true);
    expect(isTaskOverdue(SAMPLE_TASKS[1], TODAY)).toBe(false);
    expect(isTaskOverdue(SAMPLE_TASKS[2], TODAY)).toBe(false);
    expect(isTaskOverdue(SAMPLE_TASKS[3], TODAY)).toBe(false);
  });

  it('computes accurate summary stats and completion rate', () => {
    expect(computeTaskStats(SAMPLE_TASKS, TODAY)).toEqual({
      total: 4,
      pending: 1,
      inProgress: 1,
      completed: 1,
      onHold: 1,
      overdue: 1,
      completionRate: 25,
    });
  });

  it('filters by search query, status, overdue, priority, and assignee', () => {
    expect(
      filterTasks(
        SAMPLE_TASKS,
        { search: 'sidebar', status: 'All', priority: 'All', assignedTo: 'All' },
        TODAY
      ).map((t) => t.id)
    ).toEqual(['t2']);

    expect(
      filterTasks(
        SAMPLE_TASKS,
        { search: '', status: 'Overdue', priority: 'All', assignedTo: 'All' },
        TODAY
      ).map((t) => t.id)
    ).toEqual(['t1']);

    expect(
      filterTasks(
        SAMPLE_TASKS,
        { search: '', status: 'All', priority: 'High', assignedTo: 'user-sam' },
        TODAY
      ).map((t) => t.id)
    ).toEqual(['t1']);
  });

  it('sorts by dueDate (invalid last), priority, and updatedAt without mutating input', () => {
    const originalOrder = SAMPLE_TASKS.map((t) => t.id);

    expect(sortTasks(SAMPLE_TASKS, 'dueDate').map((t) => t.id)).toEqual(['t2', 't1', 't3', 't4']);
    expect(sortTasks(SAMPLE_TASKS, 'priority').map((t) => t.id)).toEqual(['t1', 't4', 't3', 't2']);
    expect(sortTasks(SAMPLE_TASKS, 'updatedAt').map((t) => t.id)).toEqual(['t2', 't1', 't3', 't4']);
    expect(SAMPLE_TASKS.map((t) => t.id)).toEqual(originalOrder);
  });

  it('formats due dates, relative labels, and initials cleanly', () => {
    expect(formatDueDate('')).toBe('No due date');
    expect(formatRelativeDue('2026-12-26', 'In Progress', TODAY)).toBe('2d overdue');
    expect(formatRelativeDue('2026-12-28', 'Pending', TODAY)).toBe('Due today');
    expect(formatRelativeDue('2026-12-26', 'Completed', TODAY)).toBe('Done');
    expect(getInitials('Maya Patel')).toBe('MP');
    expect(getInitials('Alex')).toBe('AL');
    expect(getInitials('')).toBe('?');
  });
});
