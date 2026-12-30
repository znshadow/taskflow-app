import { AlertCircle, Calendar, Pencil, Trash2, User } from 'lucide-react';
import { ROLES, STATUSES } from '../../constants/taskConstants';
import {
  formatDueDate,
  formatRelativeDue,
  formatTimestamp,
  isTaskOverdue,
} from '../../utils/taskUtils';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge, StatusBadge } from '../ui/Badge';
import { SlideOver } from '../ui/SlideOver';
import { CommentsSection } from './CommentsSection';

export function TaskDetailPanel({
  task,
  isOpen,
  onClose,
  userMap,
  currentUser,
  onStatusChange,
  onEdit,
  onDelete,
  onAddComment,
}) {
  if (!task) return null;

  const isAdmin = currentUser?.role === ROLES.ADMIN;
  const assignee = userMap[task.assignedTo];
  const overdue = isTaskOverdue(task);
  const relativeDue = formatRelativeDue(task.dueDate, task.status);

  return (
    <SlideOver
      isOpen={isOpen}
      onClose={onClose}
      title={task.title}
      subtitle={
        <>
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {overdue && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
              <AlertCircle className="h-3 w-3" aria-hidden="true" />
              Overdue
            </span>
          )}
        </>
      }
      headerActions={
        isAdmin && (
          <>
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              aria-label="Edit task"
              title="Edit task"
            >
              <Pencil className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              aria-label="Delete task"
              title="Delete task"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
          </>
        )
      }
    >
      <div className="space-y-6">
        {/* Description */}
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Description
          </h3>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {task.description || 'No description provided.'}
          </p>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              Assigned to
            </p>
            {assignee ? (
              <div className="mt-1.5 flex items-center gap-2">
                <Avatar name={assignee.name} colorClass={assignee.avatarColor} size="xs" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{assignee.name}</p>
                  <p className="truncate text-xs text-slate-500">{assignee.email}</p>
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-sm text-slate-500">Unassigned</p>
            )}
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Due date
            </p>
            <p
              className={`mt-1.5 text-sm font-semibold ${
                overdue ? 'text-rose-700' : 'text-slate-900'
              }`}
            >
              {formatDueDate(task.dueDate)}
            </p>
            {relativeDue && (
              <p
                className={`mt-0.5 text-xs ${
                  overdue ? 'font-medium text-rose-600' : 'text-slate-500'
                }`}
              >
                {relativeDue}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="detail-status-select"
              className="block text-xs font-medium text-slate-500"
            >
              Status
            </label>
            <select
              id="detail-status-select"
              value={task.status}
              onChange={(event) => onStatusChange(task.id, event.target.value)}
              className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-2 focus:-outline-offset-1 focus:outline-indigo-600 cursor-pointer"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Last updated</p>
            <p className="mt-1.5 text-sm font-medium text-slate-700">
              {formatTimestamp(task.updatedAt || task.createdAt)}
            </p>
          </div>
        </div>

        {/* Discussion Thread */}
        <div className="border-t border-slate-200 pt-5">
          <CommentsSection
            comments={task.comments}
            userMap={userMap}
            currentUser={currentUser}
            onAddComment={(message) => onAddComment(task.id, message)}
          />
        </div>
      </div>
    </SlideOver>
  );
}
