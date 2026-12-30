import { PRIORITY_WEIGHT } from '../constants/taskConstants.js';

/**
 * Returns today's local date formatted as YYYY-MM-DD.
 * @returns {string}
 */
export function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a task due date string strictly matches YYYY-MM-DD.
 * @param {unknown} value
 * @returns {value is string}
 */
export function isValidDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day
  );
}

/**
 * Returns true if the task has a valid due date before today and is not completed.
 * @param {import('../types/jsdocTypes.js').Task | null | undefined} task
 * @param {string} [todayKey]
 * @returns {boolean}
 */
export function isTaskOverdue(task, todayKey = getTodayKey()) {
  if (!task || !isValidDateKey(task.dueDate) || task.status === 'Completed') {
    return false;
  }
  return task.dueDate < todayKey;
}

/**
 * Formats a YYYY-MM-DD date string for display.
 * @param {string} dateString
 * @returns {string}
 */
export function formatDueDate(dateString) {
  if (!isValidDateKey(dateString)) return 'No due date';
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Returns a short relative due label (e.g., "2d overdue", "Due today", "In 3d").
 * @param {string} dateString
 * @param {import('../types/jsdocTypes.js').TaskStatus} status
 * @param {string} [todayKey]
 * @returns {string}
 */
export function formatRelativeDue(dateString, status, todayKey = getTodayKey()) {
  if (!isValidDateKey(dateString)) return '';
  if (status === 'Completed') return 'Done';
  if (dateString === todayKey) return 'Due today';

  const [ty, tm, td] = todayKey.split('-').map(Number);
  const [dy, dm, dd] = dateString.split('-').map(Number);
  const today = new Date(ty, tm - 1, td);
  const due = new Date(dy, dm - 1, dd);
  const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return `${Math.abs(diffDays)}d overdue`;
  }
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays <= 7) return `In ${diffDays}d`;
  return '';
}

/**
 * Formats an ISO timestamp into a concise relative or localized label.
 * @param {string} isoString
 * @returns {string}
 */
export function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Extracts up to two uppercase initials from a display name.
 * @param {string} [name]
 * @returns {string}
 */
export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Computes summary counts and completion percentage for a list of tasks.
 * @param {import('../types/jsdocTypes.js').Task[]} tasks
 * @param {string} [todayKey]
 * @returns {import('../types/jsdocTypes.js').TaskStats}
 */
export function computeTaskStats(tasks, todayKey = getTodayKey()) {
  const stats = {
    total: tasks.length,
    pending: 0,
    inProgress: 0,
    completed: 0,
    onHold: 0,
    overdue: 0,
    completionRate: 0,
  };

  for (const task of tasks) {
    if (task.status === 'Pending') stats.pending += 1;
    else if (task.status === 'In Progress') stats.inProgress += 1;
    else if (task.status === 'Completed') stats.completed += 1;
    else if (task.status === 'On Hold') stats.onHold += 1;

    if (isTaskOverdue(task, todayKey)) {
      stats.overdue += 1;
    }
  }

  stats.completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return stats;
}

/**
 * Filters tasks by search text, status (including "Overdue"), priority, and assignee.
 * @param {import('../types/jsdocTypes.js').Task[]} tasks
 * @param {import('../types/jsdocTypes.js').TaskFiltersState} filters
 * @param {string} [todayKey]
 * @returns {import('../types/jsdocTypes.js').Task[]}
 */
export function filterTasks(tasks, filters, todayKey = getTodayKey()) {
  const query = (filters.search || '').trim().toLowerCase();

  return tasks.filter((task) => {
    if (query) {
      const inTitle = (task.title || '').toLowerCase().includes(query);
      const inDesc = (task.description || '').toLowerCase().includes(query);
      if (!inTitle && !inDesc) return false;
    }

    if (filters.status && filters.status !== 'All') {
      if (filters.status === 'Overdue') {
        if (!isTaskOverdue(task, todayKey)) return false;
      } else if (task.status !== filters.status) {
        return false;
      }
    }

    if (filters.priority && filters.priority !== 'All') {
      if (task.priority !== filters.priority) return false;
    }

    if (filters.assignedTo && filters.assignedTo !== 'All') {
      if (task.assignedTo !== filters.assignedTo) return false;
    }

    return true;
  });
}

/**
 * Returns a new sorted array of tasks without mutating the original list.
 * @param {import('../types/jsdocTypes.js').Task[]} tasks
 * @param {import('../types/jsdocTypes.js').SortOption} sortBy
 * @returns {import('../types/jsdocTypes.js').Task[]}
 */
export function sortTasks(tasks, sortBy = 'dueDate') {
  const copy = [...tasks];

  copy.sort((a, b) => {
    if (sortBy === 'priority') {
      const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      if (diff !== 0) return diff;
      // Tie-break by soonest due date
      return compareDueDates(a.dueDate, b.dueDate);
    }

    if (sortBy === 'updatedAt') {
      const timeA = Date.parse(a.updatedAt || a.createdAt || '') || 0;
      const timeB = Date.parse(b.updatedAt || b.createdAt || '') || 0;
      if (timeB !== timeA) return timeB - timeA;
      return compareDueDates(a.dueDate, b.dueDate);
    }

    // Default: dueDate soonest first, missing/invalid dates at the end
    const dueDiff = compareDueDates(a.dueDate, b.dueDate);
    if (dueDiff !== 0) return dueDiff;
    return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
  });

  return copy;
}

/**
 * Compares two YYYY-MM-DD strings with invalid/empty dates sorted last.
 * @param {string} dateA
 * @param {string} dateB
 * @returns {number}
 */
function compareDueDates(dateA, dateB) {
  const validA = isValidDateKey(dateA);
  const validB = isValidDateKey(dateB);
  if (validA && validB) return dateA.localeCompare(dateB);
  if (validA) return -1;
  if (validB) return 1;
  return 0;
}

/**
 * Generates a unique prefixed ID.
 * @param {string} [prefix]
 * @returns {string}
 */
export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
