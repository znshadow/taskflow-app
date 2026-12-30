import {
  PRIORITIES,
  ROLES,
  STATUSES,
  STORAGE_KEYS,
  STORAGE_VERSION,
} from '../constants/taskConstants.js';
import { SEED_USERS, createSeedTasks } from '../data/seedData.js';
import { generateId, isValidDateKey } from './taskUtils.js';

const VALID_ROLES = new Set([ROLES.ADMIN, ROLES.USER]);
const VALID_STATUSES = new Set(STATUSES);
const VALID_PRIORITIES = new Set(PRIORITIES);

/**
 * Safely returns an ISO timestamp string or falls back to the provided value.
 * @param {unknown} value
 * @param {string} fallback
 * @returns {string}
 */
function sanitizeTimestamp(value, fallback) {
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) {
    return value;
  }
  return fallback;
}

/**
 * Sanitizes a single user record. Returns null if required fields are missing.
 * @param {unknown} item
 * @returns {import('../types/jsdocTypes.js').User | null}
 */
export function sanitizeUser(item) {
  if (!item || typeof item !== 'object') return null;
  const record = /** @type {Record<string, unknown>} */ (item);

  const id = typeof record.id === 'string' ? record.id.trim() : '';
  const name = typeof record.name === 'string' ? record.name.trim() : '';
  const email = typeof record.email === 'string' ? record.email.trim() : '';

  if (!id || !name || !email) return null;

  const role =
    typeof record.role === 'string' && VALID_ROLES.has(record.role) ? record.role : ROLES.USER;

  return {
    id,
    name,
    email,
    role,
    title: typeof record.title === 'string' ? record.title.trim() : role,
    avatarColor:
      typeof record.avatarColor === 'string' && record.avatarColor.trim()
        ? record.avatarColor.trim()
        : role === ROLES.ADMIN
          ? 'bg-indigo-600 text-white'
          : 'bg-teal-600 text-white',
  };
}

/**
 * Sanitizes a single comment record. Returns null if malformed or empty.
 * @param {unknown} item
 * @returns {import('../types/jsdocTypes.js').Comment | null}
 */
export function sanitizeComment(item) {
  if (!item || typeof item !== 'object') return null;
  const record = /** @type {Record<string, unknown>} */ (item);

  const message = typeof record.message === 'string' ? record.message.trim() : '';
  if (!message) return null;

  const fallbackTime = new Date().toISOString();
  const authorRole =
    typeof record.authorRole === 'string' && VALID_ROLES.has(record.authorRole)
      ? record.authorRole
      : ROLES.USER;

  return {
    id: typeof record.id === 'string' && record.id.trim() ? record.id.trim() : generateId('cmt'),
    authorId: typeof record.authorId === 'string' ? record.authorId.trim() : 'unknown',
    authorName:
      typeof record.authorName === 'string' && record.authorName.trim()
        ? record.authorName.trim()
        : 'Unknown user',
    authorRole,
    message,
    createdAt: sanitizeTimestamp(record.createdAt, fallbackTime),
  };
}

/**
 * Sanitizes a single task record and its nested comments. Returns null if malformed.
 * @param {unknown} item
 * @returns {import('../types/jsdocTypes.js').Task | null}
 */
export function sanitizeTask(item) {
  if (!item || typeof item !== 'object') return null;
  const record = /** @type {Record<string, unknown>} */ (item);

  const id = typeof record.id === 'string' ? record.id.trim() : '';
  const title = typeof record.title === 'string' ? record.title.trim() : '';
  if (!id || !title) return null;

  const fallbackTime = new Date().toISOString();
  const createdAt = sanitizeTimestamp(record.createdAt, fallbackTime);
  const updatedAt = sanitizeTimestamp(record.updatedAt, createdAt);

  const comments = Array.isArray(record.comments)
    ? record.comments.map(sanitizeComment).filter(Boolean)
    : [];

  return {
    id,
    title,
    description: typeof record.description === 'string' ? record.description.trim() : '',
    assignedTo: typeof record.assignedTo === 'string' ? record.assignedTo.trim() : '',
    priority:
      typeof record.priority === 'string' && VALID_PRIORITIES.has(record.priority)
        ? record.priority
        : 'Medium',
    dueDate: isValidDateKey(record.dueDate) ? record.dueDate : '',
    status:
      typeof record.status === 'string' && VALID_STATUSES.has(record.status)
        ? record.status
        : 'Pending',
    createdAt,
    updatedAt,
    comments,
  };
}

/**
 * Sanitizes a users array, dropping invalid entries and duplicate IDs.
 * @param {unknown} value
 * @returns {import('../types/jsdocTypes.js').User[]}
 */
export function sanitizeUsersList(value) {
  if (!Array.isArray(value)) return [];
  const seenIds = new Set();
  const result = [];
  for (const item of value) {
    const clean = sanitizeUser(item);
    if (clean && !seenIds.has(clean.id)) {
      seenIds.add(clean.id);
      result.push(clean);
    }
  }
  return result;
}

/**
 * Sanitizes a tasks array, dropping malformed entries and duplicate IDs.
 * @param {unknown} value
 * @returns {import('../types/jsdocTypes.js').Task[]}
 */
export function sanitizeTasksList(value) {
  if (!Array.isArray(value)) return [];
  const seenIds = new Set();
  const result = [];
  for (const item of value) {
    const clean = sanitizeTask(item);
    if (clean && !seenIds.has(clean.id)) {
      seenIds.add(clean.id);
      result.push(clean);
    }
  }
  return result;
}

/**
 * Wraps data inside a versioned storage envelope.
 * @param {unknown} data
 * @returns {import('../types/jsdocTypes.js').StorageEnvelope}
 */
export function createEnvelope(data) {
  return {
    version: STORAGE_VERSION,
    data,
  };
}

/**
 * Unwraps a versioned envelope or returns version 0 for legacy raw values.
 * @param {unknown} parsed
 * @returns {{ version: number, data: unknown }}
 */
function unwrapEnvelope(parsed) {
  if (
    parsed &&
    typeof parsed === 'object' &&
    !Array.isArray(parsed) &&
    typeof parsed.version === 'number' &&
    'data' in parsed
  ) {
    return {
      version: parsed.version,
      data: parsed.data,
    };
  }
  return { version: 0, data: parsed };
}

/**
 * Migrates raw parsed tasks data to the current storage version and sanitizes entries.
 * Add future `case 1:` -> v2 transformations here as the schema evolves.
 * @param {unknown} parsed
 * @returns {{ tasks: import('../types/jsdocTypes.js').Task[], migrated: boolean, valid: boolean }}
 */
export function migrateTasksPayload(parsed) {
  const envelope = unwrapEnvelope(parsed);
  let { version, data } = envelope;
  let migrated = version !== STORAGE_VERSION;

  if (version === 0) {
    // Legacy v0 stored a raw tasks array directly.
    if (!Array.isArray(data)) {
      return { tasks: [], migrated: false, valid: false };
    }
    version = 1;
    migrated = true;
  }

  if (version > STORAGE_VERSION || !Array.isArray(data)) {
    return { tasks: [], migrated: false, valid: false };
  }

  return {
    tasks: sanitizeTasksList(data),
    migrated,
    valid: true,
  };
}

/**
 * Migrates raw parsed users data to the current storage version and sanitizes entries.
 * @param {unknown} parsed
 * @returns {{ users: import('../types/jsdocTypes.js').User[], migrated: boolean, valid: boolean }}
 */
export function migrateUsersPayload(parsed) {
  const envelope = unwrapEnvelope(parsed);
  let { version, data } = envelope;
  let migrated = version !== STORAGE_VERSION;

  if (version === 0) {
    if (!Array.isArray(data)) {
      return { users: [], migrated: false, valid: false };
    }
    version = 1;
    migrated = true;
  }

  if (version > STORAGE_VERSION || !Array.isArray(data)) {
    return { users: [], migrated: false, valid: false };
  }

  const users = sanitizeUsersList(data);
  return {
    users,
    migrated,
    valid: users.length > 0,
  };
}

/**
 * Migrates raw parsed session data to the current storage version.
 * @param {unknown} parsed
 * @returns {{ sessionId: string | null, migrated: boolean }}
 */
export function migrateSessionPayload(parsed) {
  const envelope = unwrapEnvelope(parsed);
  const migrated = envelope.version !== STORAGE_VERSION;
  const sessionId =
    typeof envelope.data === 'string' && envelope.data.trim() ? envelope.data.trim() : null;
  return { sessionId, migrated };
}

/**
 * Parses raw JSON from localStorage safely.
 * @param {string | null} raw
 * @returns {{ ok: boolean, value: unknown }}
 */
function safeJsonParse(raw) {
  if (!raw) return { ok: false, value: null };
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch {
    return { ok: false, value: null };
  }
}

/**
 * Writes a versioned value to localStorage and reports failures explicitly.
 * @param {string} key
 * @param {unknown} value
 * @returns {import('../types/jsdocTypes.js').StorageResult}
 */
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(createEnvelope(value)));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Could not save changes to browser storage. Your browser may be full or blocking storage, so recent updates may not persist after refresh.',
    };
  }
}

/**
 * Removes a key from localStorage and reports failures explicitly.
 * @param {string} key
 * @returns {import('../types/jsdocTypes.js').StorageResult}
 */
export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Could not update your saved session in browser storage.',
    };
  }
}

/**
 * Reads a raw localStorage value safely.
 * @param {string} key
 * @returns {string | null}
 */
function safeReadRaw(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Loads, migrates, and sanitizes users from localStorage, falling back to seeded users.
 * @returns {{ users: import('../types/jsdocTypes.js').User[], error: string | null }}
 */
export function loadInitialUsers() {
  const parsed = safeJsonParse(safeReadRaw(STORAGE_KEYS.USERS));
  if (parsed.ok) {
    const result = migrateUsersPayload(parsed.value);
    if (result.valid) {
      const saveResult = result.migrated
        ? writeStorage(STORAGE_KEYS.USERS, result.users)
        : { ok: true };
      return { users: result.users, error: saveResult.ok ? null : saveResult.error || null };
    }
  }
  const saveResult = writeStorage(STORAGE_KEYS.USERS, SEED_USERS);
  return { users: SEED_USERS, error: saveResult.ok ? null : saveResult.error || null };
}

/**
 * Loads, migrates, and sanitizes tasks from localStorage, falling back to seeded tasks.
 * @returns {{ tasks: import('../types/jsdocTypes.js').Task[], error: string | null }}
 */
export function loadInitialTasks() {
  const parsed = safeJsonParse(safeReadRaw(STORAGE_KEYS.TASKS));
  if (parsed.ok) {
    const result = migrateTasksPayload(parsed.value);
    if (result.valid) {
      const saveResult = result.migrated
        ? writeStorage(STORAGE_KEYS.TASKS, result.tasks)
        : { ok: true };
      return { tasks: result.tasks, error: saveResult.ok ? null : saveResult.error || null };
    }
  }
  const seeded = createSeedTasks();
  const saveResult = writeStorage(STORAGE_KEYS.TASKS, seeded);
  return { tasks: seeded, error: saveResult.ok ? null : saveResult.error || null };
}

/**
 * Loads and migrates the signed-in user ID from localStorage.
 * @returns {string | null}
 */
export function loadInitialSessionId() {
  const parsed = safeJsonParse(safeReadRaw(STORAGE_KEYS.SESSION));
  if (!parsed.ok) return null;
  const result = migrateSessionPayload(parsed.value);
  if (result.migrated && result.sessionId) {
    writeStorage(STORAGE_KEYS.SESSION, result.sessionId);
  }
  return result.sessionId;
}

/**
 * Parses a cross-tab `storage` event payload for tasks.
 * @param {string | null} rawValue
 * @returns {import('../types/jsdocTypes.js').Task[] | null}
 */
export function parseTasksStorageEvent(rawValue) {
  if (rawValue === null) return createSeedTasks();
  const parsed = safeJsonParse(rawValue);
  if (!parsed.ok) return null;
  const result = migrateTasksPayload(parsed.value);
  return result.valid ? result.tasks : null;
}

/**
 * Parses a cross-tab `storage` event payload for users.
 * @param {string | null} rawValue
 * @returns {import('../types/jsdocTypes.js').User[] | null}
 */
export function parseUsersStorageEvent(rawValue) {
  if (rawValue === null) return SEED_USERS;
  const parsed = safeJsonParse(rawValue);
  if (!parsed.ok) return null;
  const result = migrateUsersPayload(parsed.value);
  return result.valid ? result.users : null;
}

/**
 * Parses a cross-tab `storage` event payload for the active session ID.
 * @param {string | null} rawValue
 * @returns {string | null}
 */
export function parseSessionStorageEvent(rawValue) {
  if (rawValue === null) return null;
  const parsed = safeJsonParse(rawValue);
  if (!parsed.ok) return null;
  return migrateSessionPayload(parsed.value).sessionId;
}
