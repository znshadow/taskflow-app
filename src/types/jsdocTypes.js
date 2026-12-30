/**
 * Shared JSDoc type definitions for TaskFlow.
 * Plain JavaScript only — no TypeScript syntax or build step required.
 */

/**
 * @typedef {'Admin' | 'User'} Role
 */

/**
 * @typedef {'Pending' | 'In Progress' | 'Completed' | 'On Hold'} TaskStatus
 */

/**
 * @typedef {'Low' | 'Medium' | 'High'} TaskPriority
 */

/**
 * @typedef {'dueDate' | 'priority' | 'updatedAt'} SortOption
 */

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {Role} role
 * @property {string} title
 * @property {string} avatarColor
 */

/**
 * @typedef {Object} Comment
 * @property {string} id
 * @property {string} authorId
 * @property {string} authorName
 * @property {Role} authorRole
 * @property {string} message
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} assignedTo
 * @property {TaskPriority} priority
 * @property {string} dueDate
 * @property {TaskStatus} status
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {Comment[]} comments
 */

/**
 * @typedef {Object} TaskInput
 * @property {string} title
 * @property {string} description
 * @property {string} assignedTo
 * @property {TaskPriority} priority
 * @property {string} dueDate
 * @property {TaskStatus} status
 */

/**
 * @typedef {Object} TaskFiltersState
 * @property {string} search
 * @property {'All' | TaskStatus | 'Overdue'} status
 * @property {'All' | TaskPriority} priority
 * @property {string} assignedTo
 */

/**
 * @typedef {Object} TaskStats
 * @property {number} total
 * @property {number} pending
 * @property {number} inProgress
 * @property {number} completed
 * @property {number} onHold
 * @property {number} overdue
 * @property {number} completionRate
 */

/**
 * @typedef {Object} StorageEnvelope
 * @property {number} version
 * @property {unknown} data
 */

/**
 * @typedef {Object} StorageResult
 * @property {boolean} ok
 * @property {string} [error]
 */

/**
 * @typedef {Object} ActionResult
 * @property {boolean} ok
 * @property {string} [error]
 * @property {Task} [task]
 * @property {Comment} [comment]
 * @property {User} [user]
 */

/**
 * @typedef {
 *   | { type: 'none' }
 *   | { type: 'create' }
 *   | { type: 'edit', taskId: string }
 *   | { type: 'detail', taskId: string }
 *   | { type: 'delete', taskId: string }
 * } DialogState
 */

export {};
