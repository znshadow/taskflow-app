import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { PRIORITIES, ROLES, STATUSES, STORAGE_KEYS } from '../constants/taskConstants.js';
import { loadInitialTasks, parseTasksStorageEvent, writeStorage } from '../utils/storage.js';
import { generateId } from '../utils/taskUtils.js';
import { useAuth } from './AuthContext.jsx';

const TaskContext = createContext(null);

const VALID_STATUSES = new Set(STATUSES);
const VALID_PRIORITIES = new Set(PRIORITIES);

/**
 * Pure reducer handling all task state transitions.
 * @param {import('../types/jsdocTypes.js').Task[]} state
 * @param {{ type: string, payload: any }} action
 * @returns {import('../types/jsdocTypes.js').Task[]}
 */
export function taskReducer(state, action) {
  switch (action.type) {
    case 'CREATE_TASK':
      return [action.payload, ...state];

    case 'UPDATE_TASK': {
      const { taskId, updates, updatedAt } = action.payload;
      return state.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          ...updates,
          title: updates.title !== undefined ? updates.title.trim() : task.title,
          description:
            updates.description !== undefined ? updates.description.trim() : task.description,
          updatedAt,
        };
      });
    }

    case 'UPDATE_STATUS': {
      const { taskId, status, updatedAt } = action.payload;
      return state.map((task) => (task.id === taskId ? { ...task, status, updatedAt } : task));
    }

    case 'DELETE_TASK':
      return state.filter((task) => task.id !== action.payload.taskId);

    case 'ADD_COMMENT': {
      const { taskId, comment } = action.payload;
      return state.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          updatedAt: comment.createdAt,
          comments: [...(task.comments || []), comment],
        };
      });
    }

    case 'REPLACE_TASKS':
      return action.payload;

    default:
      return state;
  }
}

/**
 * Manages task state via useReducer, enforces role-based permissions inside actions,
 * persists changes to localStorage with error reporting, and syncs across browser tabs.
 * @param {{ children: import('react').ReactNode }} props
 */
export function TaskProvider({ children }) {
  const { currentUser, userMap } = useAuth();
  const [initialLoad] = useState(() => loadInitialTasks());
  const [tasks, dispatch] = useReducer(taskReducer, initialLoad.tasks);
  const [taskStorageError, setTaskStorageError] = useState(initialLoad.error);
  const isFirstPersist = useRef(true);
  const skipNextPersist = useRef(false);

  // Persist task mutations to localStorage (skipping initial mount and cross-tab replacements).
  useEffect(() => {
    if (isFirstPersist.current) {
      isFirstPersist.current = false;
      return;
    }
    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }

    const result = writeStorage(STORAGE_KEYS.TASKS, tasks);
    setTaskStorageError(result.ok ? null : result.error || null);
  }, [tasks]);

  // Synchronize tasks when modified in another browser tab.
  useEffect(() => {
    const handleStorageEvent = (event) => {
      if (event.key !== STORAGE_KEYS.TASKS) return;
      const nextTasks = parseTasksStorageEvent(event.newValue);
      if (nextTasks) {
        skipNextPersist.current = true;
        dispatch({ type: 'REPLACE_TASKS', payload: nextTasks });
        setTaskStorageError(null);
      }
    };

    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, []);

  /**
   * Creates a new task (Admin only).
   * @param {import('../types/jsdocTypes.js').TaskInput} taskInput
   * @returns {import('../types/jsdocTypes.js').ActionResult}
   */
  const createTask = useCallback(
    (taskInput) => {
      if (!currentUser || currentUser.role !== ROLES.ADMIN) {
        return { ok: false, error: 'Only admins can create tasks.' };
      }

      const title = (taskInput.title || '').trim();
      const description = (taskInput.description || '').trim();
      if (title.length < 3 || !description) {
        return { ok: false, error: 'Task title and description are required.' };
      }
      if (!taskInput.assignedTo || !userMap[taskInput.assignedTo]) {
        return { ok: false, error: 'Please assign this task to a valid user.' };
      }
      if (!taskInput.dueDate) {
        return { ok: false, error: 'Due date is required.' };
      }

      const now = new Date().toISOString();
      /** @type {import('../types/jsdocTypes.js').Task} */
      const newTask = {
        id: generateId('task'),
        title,
        description,
        assignedTo: taskInput.assignedTo,
        priority: VALID_PRIORITIES.has(taskInput.priority) ? taskInput.priority : 'Medium',
        dueDate: taskInput.dueDate,
        status: VALID_STATUSES.has(taskInput.status) ? taskInput.status : 'Pending',
        createdAt: now,
        updatedAt: now,
        comments: [],
      };

      dispatch({ type: 'CREATE_TASK', payload: newTask });
      return { ok: true, task: newTask };
    },
    [currentUser, userMap]
  );

  /**
   * Updates task details/assignment (Admin only).
   * @param {string} taskId
   * @param {Partial<import('../types/jsdocTypes.js').TaskInput>} updates
   * @returns {import('../types/jsdocTypes.js').ActionResult}
   */
  const updateTask = useCallback(
    (taskId, updates) => {
      if (!currentUser || currentUser.role !== ROLES.ADMIN) {
        return { ok: false, error: 'Only admins can edit or reassign tasks.' };
      }

      const existing = tasks.find((task) => task.id === taskId);
      if (!existing) {
        return { ok: false, error: 'Task not found.' };
      }
      if (updates.assignedTo !== undefined && !userMap[updates.assignedTo]) {
        return { ok: false, error: 'Please assign this task to a valid user.' };
      }

      const sanitizedUpdates = { ...updates };
      if (updates.status !== undefined && !VALID_STATUSES.has(updates.status)) {
        delete sanitizedUpdates.status;
      }
      if (updates.priority !== undefined && !VALID_PRIORITIES.has(updates.priority)) {
        delete sanitizedUpdates.priority;
      }

      const updatedAt = new Date().toISOString();
      dispatch({
        type: 'UPDATE_TASK',
        payload: { taskId, updates: sanitizedUpdates, updatedAt },
      });
      return {
        ok: true,
        task: { ...existing, ...sanitizedUpdates, updatedAt },
      };
    },
    [currentUser, tasks, userMap]
  );

  /**
   * Updates a task's status (Admin for any task; User only for tasks assigned to them).
   * @param {string} taskId
   * @param {import('../types/jsdocTypes.js').TaskStatus} status
   * @returns {import('../types/jsdocTypes.js').ActionResult}
   */
  const updateTaskStatus = useCallback(
    (taskId, status) => {
      if (!currentUser) {
        return { ok: false, error: 'You must be signed in to update task status.' };
      }
      if (!VALID_STATUSES.has(status)) {
        return { ok: false, error: 'Invalid task status.' };
      }

      const existing = tasks.find((task) => task.id === taskId);
      if (!existing) {
        return { ok: false, error: 'Task not found.' };
      }

      const isAdmin = currentUser.role === ROLES.ADMIN;
      if (!isAdmin && existing.assignedTo !== currentUser.id) {
        return { ok: false, error: 'You can only update the status of your assigned tasks.' };
      }

      const updatedAt = new Date().toISOString();
      dispatch({ type: 'UPDATE_STATUS', payload: { taskId, status, updatedAt } });
      return { ok: true, task: { ...existing, status, updatedAt } };
    },
    [currentUser, tasks]
  );

  /**
   * Deletes a task permanently (Admin only).
   * @param {string} taskId
   * @returns {import('../types/jsdocTypes.js').ActionResult}
   */
  const deleteTask = useCallback(
    (taskId) => {
      if (!currentUser || currentUser.role !== ROLES.ADMIN) {
        return { ok: false, error: 'Only admins can delete tasks.' };
      }

      const existing = tasks.find((task) => task.id === taskId);
      if (!existing) {
        return { ok: false, error: 'Task not found.' };
      }

      dispatch({ type: 'DELETE_TASK', payload: { taskId } });
      return { ok: true, task: existing };
    },
    [currentUser, tasks]
  );

  /**
   * Posts a comment on a task (Admin for any task; User only for tasks assigned to them).
   * @param {string} taskId
   * @param {string} message
   * @returns {import('../types/jsdocTypes.js').ActionResult}
   */
  const addComment = useCallback(
    (taskId, message) => {
      if (!currentUser) {
        return { ok: false, error: 'You must be signed in to post a comment.' };
      }

      const trimmed = (message || '').trim();
      if (!trimmed) {
        return { ok: false, error: 'Please write a message before posting.' };
      }

      const existing = tasks.find((task) => task.id === taskId);
      if (!existing) {
        return { ok: false, error: 'Task not found.' };
      }

      const isAdmin = currentUser.role === ROLES.ADMIN;
      if (!isAdmin && existing.assignedTo !== currentUser.id) {
        return { ok: false, error: 'You can only comment on tasks assigned to you.' };
      }

      /** @type {import('../types/jsdocTypes.js').Comment} */
      const newComment = {
        id: generateId('cmt'),
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        message: trimmed,
        createdAt: new Date().toISOString(),
      };

      dispatch({ type: 'ADD_COMMENT', payload: { taskId, comment: newComment } });
      return { ok: true, comment: newComment };
    },
    [currentUser, tasks]
  );

  const clearTaskStorageError = useCallback(() => {
    setTaskStorageError(null);
  }, []);

  const value = useMemo(
    () => ({
      tasks,
      taskStorageError,
      clearTaskStorageError,
      createTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      addComment,
    }),
    [
      tasks,
      taskStorageError,
      clearTaskStorageError,
      createTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      addComment,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return ctx;
}
