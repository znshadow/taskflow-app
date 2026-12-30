# TaskFlow — Task Manager

A responsive Task Manager web application built with **React**, **JavaScript (JSX)**, and **Tailwind CSS v4**. All data—users, tasks, comments, and the active sign-in session—is persisted locally in `localStorage` with schema versioning, sanitization, and cross-tab sync.

## Demo Accounts

Sign in using one-click account selection or by typing any of the seeded email addresses below (no password is required):

| Name        | Role      | Email               |
| ----------- | --------- | ------------------- |
| Maya Patel  | **Admin** | `admin@example.com` |
| Alex Rivera | **User**  | `alex@example.com`  |
| Sam Chen    | **User**  | `sam@example.com`   |

You can switch between accounts at any time from the sidebar (**Switch Account**) or the top-right account menu.

## Features & Architecture

- **Separate state contexts & enforced permissions**
  - `AuthContext` manages seeded users, active session, and cross-tab session sync.
  - `TaskContext` uses `useReducer` for task actions (create, edit, status update, delete, comment, cross-tab replace) and enforces role permissions inside each action function—not just in the UI.
  - Single discriminated dialog state ensures only one modal or slide-over panel is open at a time.
- **Resilient `localStorage` persistence**
  - Versioned storage envelope (`STORAGE_VERSION = 1`) with automatic migration from legacy unversioned arrays.
  - Strict sanitization drops or repairs malformed users, tasks, and comments on load so corrupted storage cannot crash the app.
  - Clear `role="alert"` warning banner if saving to `localStorage` fails.
  - Cross-tab synchronization via the `storage` event.
- **Accessibility & usability**
  - Dialogs and slide-overs move focus inside on open, trap `Tab` navigation, close with `Escape`, restore focus to the trigger control, and generate unique ARIA IDs with React `useId()`.
  - Polite `aria-live="polite"` announcements and toast notifications for task creation, edits, status updates, deletions, and comment posts.
  - Task sorting by due date (soonest), priority (high to low), and last updated (newest).
  - Comment submission shortcut: `Ctrl+Enter` (or `Cmd+Enter` on Mac) posts a comment while `Enter` inserts a newline.
- **Role-based dashboards**
  - **Admin Dashboard:** Summary cards for Total, Pending, In Progress, Completed, and Overdue tasks (click any card to filter); create, edit, assign, and delete tasks; search, sort, and filter by status, priority, and assignee.
  - **User Dashboard:** Shows only tasks assigned to the signed-in user, status counts and completion progress bar, inline status updates, sorting/filtering, and full discussion threads.

## Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start local dev server (typically http://localhost:5173)
npm run build      # Build production bundle
npm run preview    # Preview production build
npm run lint       # Run ESLint (includes React Hooks & jsx-a11y rules)
npm run format     # Format files with Prettier
npm test           # Run Vitest unit tests
```

## Notes on Styling & Code Quality

- All component styling uses **Tailwind CSS utility classes**. The single one-line `src/index.css` file contains only `@import "tailwindcss";` as required by Tailwind CSS v4 (`@tailwindcss/vite`).
- All source files are plain JavaScript/JSX with shared JSDoc `@typedef` definitions in `src/types/jsdocTypes.js` (no TypeScript).
