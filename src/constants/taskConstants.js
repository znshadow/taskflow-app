/**
 * Current schema version stored in localStorage envelopes.
 * Unversioned legacy arrays/strings are treated as version 0 and migrated automatically.
 */
export const STORAGE_VERSION = 1;

export const STORAGE_KEYS = {
  USERS: 'taskflow_users_v1',
  TASKS: 'taskflow_tasks_v1',
  SESSION: 'taskflow_session_v1',
};

/** @type {{ ADMIN: 'Admin', USER: 'User' }} */
export const ROLES = {
  ADMIN: 'Admin',
  USER: 'User',
};

/** @type {import('../types/jsdocTypes.js').TaskStatus[]} */
export const STATUSES = ['Pending', 'In Progress', 'Completed', 'On Hold'];

/** @type {import('../types/jsdocTypes.js').TaskPriority[]} */
export const PRIORITIES = ['Low', 'Medium', 'High'];

/** @type {Record<import('../types/jsdocTypes.js').TaskPriority, number>} */
export const PRIORITY_WEIGHT = {
  High: 3,
  Medium: 2,
  Low: 1,
};

/** @type {Array<{ value: import('../types/jsdocTypes.js').SortOption, label: string }>} */
export const SORT_OPTIONS = [
  { value: 'dueDate', label: 'Due date (soonest)' },
  { value: 'priority', label: 'Priority (high to low)' },
  { value: 'updatedAt', label: 'Last updated (newest)' },
];

export const STATUS_STYLES = {
  Pending: {
    badge: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  'In Progress': {
    badge: 'bg-blue-50 text-blue-800 ring-blue-600/20',
    dot: 'bg-blue-500',
  },
  Completed: {
    badge: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
    dot: 'bg-emerald-500',
  },
  'On Hold': {
    badge: 'bg-slate-100 text-slate-700 ring-slate-500/20',
    dot: 'bg-slate-500',
  },
};

export const PRIORITY_STYLES = {
  Low: {
    badge: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  },
  Medium: {
    badge: 'bg-indigo-50 text-indigo-800 ring-indigo-600/20',
  },
  High: {
    badge: 'bg-rose-50 text-rose-800 ring-rose-600/20',
  },
};

export const ROLE_STYLES = {
  Admin: 'bg-indigo-100 text-indigo-800 ring-indigo-600/20',
  User: 'bg-teal-50 text-teal-800 ring-teal-600/20',
};
