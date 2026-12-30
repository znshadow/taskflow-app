import { ROLES } from '../constants/taskConstants.js';

/**
 * Returns a YYYY-MM-DD date string offset from today.
 * @param {number} daysFromToday
 * @returns {string}
 */
function offsetDate(daysFromToday) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns an ISO timestamp offset backward from now.
 * @param {number} hoursAgo
 * @returns {string}
 */
function offsetTimestamp(hoursAgo) {
  const date = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
  return date.toISOString();
}

/** @type {import('../types/jsdocTypes.js').User[]} */
export const SEED_USERS = [
  {
    id: 'user-admin',
    name: 'Maya Patel',
    email: 'admin@example.com',
    role: ROLES.ADMIN,
    title: 'Project Admin',
    avatarColor: 'bg-indigo-600 text-white',
  },
  {
    id: 'user-alex',
    name: 'Alex Rivera',
    email: 'alex@example.com',
    role: ROLES.USER,
    title: 'Frontend Developer',
    avatarColor: 'bg-teal-600 text-white',
  },
  {
    id: 'user-sam',
    name: 'Sam Chen',
    email: 'sam@example.com',
    role: ROLES.USER,
    title: 'Product Designer',
    avatarColor: 'bg-amber-600 text-white',
  },
];

/**
 * Creates the initial set of seeded tasks with dates relative to today.
 * @returns {import('../types/jsdocTypes.js').Task[]}
 */
export function createSeedTasks() {
  return [
    {
      id: 'task-101',
      title: 'Finalize onboarding flow wireframes',
      description:
        'Update the three-step welcome screens to reflect the new workspace setup checklist and confirm empty-state copy with the team.',
      assignedTo: 'user-sam',
      priority: 'High',
      dueDate: offsetDate(-2),
      status: 'In Progress',
      createdAt: offsetTimestamp(96),
      updatedAt: offsetTimestamp(4),
      comments: [
        {
          id: 'cmt-1',
          authorId: 'user-admin',
          authorName: 'Maya Patel',
          authorRole: ROLES.ADMIN,
          message:
            'Please make sure the mobile spacing matches our updated card layout before we hand this off.',
          createdAt: offsetTimestamp(28),
        },
        {
          id: 'cmt-2',
          authorId: 'user-sam',
          authorName: 'Sam Chen',
          authorRole: ROLES.USER,
          message:
            'Updated step 2 and step 3. Should we keep the skip button visible on the first screen?',
          createdAt: offsetTimestamp(12),
        },
        {
          id: 'cmt-3',
          authorId: 'user-admin',
          authorName: 'Maya Patel',
          authorRole: ROLES.ADMIN,
          message:
            'Yes, let’s keep "Skip for now" as a subtle link in the top right so returning users are never blocked.',
          createdAt: offsetTimestamp(4),
        },
      ],
    },
    {
      id: 'task-102',
      title: 'Build responsive dashboard navigation',
      description:
        'Implement the collapsible sidebar for desktop and a slide-out drawer for smaller screens with clear active state indicators.',
      assignedTo: 'user-alex',
      priority: 'High',
      dueDate: offsetDate(2),
      status: 'In Progress',
      createdAt: offsetTimestamp(72),
      updatedAt: offsetTimestamp(6),
      comments: [
        {
          id: 'cmt-4',
          authorId: 'user-alex',
          authorName: 'Alex Rivera',
          authorRole: ROLES.USER,
          message:
            'Desktop sidebar and mobile toggle are wired up. Doing an accessibility pass on keyboard focus next.',
          createdAt: offsetTimestamp(6),
        },
      ],
    },
    {
      id: 'task-103',
      title: 'Audit color contrast on status badges',
      description:
        'Verify all status and priority badges meet WCAG AA contrast requirements on both white cards and tinted table rows.',
      assignedTo: 'user-sam',
      priority: 'Medium',
      dueDate: offsetDate(-1),
      status: 'Pending',
      createdAt: offsetTimestamp(64),
      updatedAt: offsetTimestamp(64),
      comments: [
        {
          id: 'cmt-5',
          authorId: 'user-admin',
          authorName: 'Maya Patel',
          authorRole: ROLES.ADMIN,
          message: 'Pay special attention to the Pending (amber) badge on light slate backgrounds.',
          createdAt: offsetTimestamp(48),
        },
      ],
    },
    {
      id: 'task-104',
      title: 'Add inline validation to task forms',
      description:
        'Ensure required fields like title, assigned user, and due date display helpful inline error messages before saving.',
      assignedTo: 'user-alex',
      priority: 'Medium',
      dueDate: offsetDate(4),
      status: 'Pending',
      createdAt: offsetTimestamp(40),
      updatedAt: offsetTimestamp(40),
      comments: [],
    },
    {
      id: 'task-105',
      title: 'Prepare Q1 sprint retrospective notes',
      description:
        'Summarize completed milestones, recurring blockers, and team action items for Friday’s retrospective meeting.',
      assignedTo: 'user-sam',
      priority: 'Low',
      dueDate: offsetDate(7),
      status: 'On Hold',
      createdAt: offsetTimestamp(120),
      updatedAt: offsetTimestamp(36),
      comments: [
        {
          id: 'cmt-6',
          authorId: 'user-sam',
          authorName: 'Sam Chen',
          authorRole: ROLES.USER,
          message:
            'Putting this on hold until Alex confirms the release date for the navigation update.',
          createdAt: offsetTimestamp(36),
        },
      ],
    },
    {
      id: 'task-106',
      title: 'Set up localStorage persistence layer',
      description:
        'Create clean helper functions to load, validate, and save users, tasks, comments, and the active session in browser storage.',
      assignedTo: 'user-alex',
      priority: 'High',
      dueDate: offsetDate(-3),
      status: 'Completed',
      createdAt: offsetTimestamp(140),
      updatedAt: offsetTimestamp(20),
      comments: [
        {
          id: 'cmt-7',
          authorId: 'user-alex',
          authorName: 'Alex Rivera',
          authorRole: ROLES.USER,
          message: 'Done and tested across page refreshes and account switches.',
          createdAt: offsetTimestamp(22),
        },
        {
          id: 'cmt-8',
          authorId: 'user-admin',
          authorName: 'Maya Patel',
          authorRole: ROLES.ADMIN,
          message: 'Looks great — verified comment threads persist cleanly too.',
          createdAt: offsetTimestamp(20),
        },
      ],
    },
    {
      id: 'task-107',
      title: 'Design empty state illustrations copy',
      description:
        'Write friendly, action-oriented empty state messages for filtered lists with no matches and empty comment threads.',
      assignedTo: 'user-sam',
      priority: 'Low',
      dueDate: offsetDate(-4),
      status: 'Completed',
      createdAt: offsetTimestamp(160),
      updatedAt: offsetTimestamp(50),
      comments: [],
    },
  ];
}
