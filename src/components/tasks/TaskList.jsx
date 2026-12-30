import { AlertCircle, Calendar, ClipboardList, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { STATUSES } from '../../constants/taskConstants';
import { formatDueDate, formatRelativeDue, isTaskOverdue } from '../../utils/taskUtils';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge, StatusBadge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';

export function TaskList({
  tasks,
  userMap,
  isAdmin = false,
  onOpenTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  emptyTitle = 'No tasks found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  emptyAction,
}) {
  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  Task
                </th>
                {isAdmin && (
                  <th scope="col" className="px-4 py-3.5">
                    Assignee
                  </th>
                )}
                <th scope="col" className="px-4 py-3.5">
                  Priority
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Due Date
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Notes
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {tasks.map((task) => {
                const assignee = userMap[task.assignedTo];
                const overdue = isTaskOverdue(task);
                const relativeDue = formatRelativeDue(task.dueDate, task.status);
                const commentCount = task.comments?.length || 0;

                return (
                  <tr
                    key={task.id}
                    className={`group transition-colors hover:bg-slate-50/80 ${
                      overdue ? 'bg-rose-50/20' : ''
                    }`}
                  >
                    <td className="max-w-xs px-5 py-4">
                      <button
                        type="button"
                        onClick={() => onOpenTask(task)}
                        className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
                      >
                        <p className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            {task.description}
                          </p>
                        )}
                      </button>
                    </td>

                    {isAdmin && (
                      <td className="whitespace-nowrap px-4 py-4">
                        {assignee ? (
                          <div className="flex items-center gap-2">
                            <Avatar
                              name={assignee.name}
                              colorClass={assignee.avatarColor}
                              size="xs"
                            />
                            <span className="text-xs font-medium text-slate-700">
                              {assignee.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Unassigned</span>
                        )}
                      </td>
                    )}

                    <td className="whitespace-nowrap px-4 py-4">
                      <PriorityBadge priority={task.priority} />
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="flex flex-col">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            overdue ? 'text-rose-700' : 'text-slate-700'
                          }`}
                        >
                          {overdue && (
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {formatDueDate(task.dueDate)}
                        </span>
                        {relativeDue && (
                          <span
                            className={`mt-0.5 text-[11px] ${
                              overdue ? 'font-medium text-rose-600' : 'text-slate-400'
                            }`}
                          >
                            {relativeDue}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      {!isAdmin && onStatusChange ? (
                        <select
                          aria-label={`Change status for ${task.title}`}
                          value={task.status}
                          onChange={(event) => onStatusChange(task.id, event.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-2 focus:-outline-offset-1 focus:outline-indigo-600 cursor-pointer"
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <StatusBadge status={task.status} />
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => onOpenTask(task)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-700 cursor-pointer"
                        aria-label={`View ${commentCount} comments on ${task.title}`}
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        {commentCount}
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenTask(task)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-50 cursor-pointer"
                        >
                          Details
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditTask(task)}
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                              aria-label={`Edit ${task.title}`}
                              title="Edit task"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteTask(task)}
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              aria-label={`Delete ${task.title}`}
                              title="Delete task"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {tasks.map((task) => {
          const assignee = userMap[task.assignedTo];
          const overdue = isTaskOverdue(task);
          const relativeDue = formatRelativeDue(task.dueDate, task.status);
          const commentCount = task.comments?.length || 0;

          return (
            <article
              key={task.id}
              className={`rounded-2xl border bg-white p-4 shadow-xs ${
                overdue ? 'border-rose-200' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenTask(task)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <h3 className="text-sm font-semibold text-slate-900">{task.title}</h3>
                  {task.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">{task.description}</p>
                  )}
                </button>
                <PriorityBadge priority={task.priority} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    overdue ? 'text-rose-600' : 'text-slate-500'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatDueDate(task.dueDate)}
                  {relativeDue ? ` · ${relativeDue}` : ''}
                </span>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2 min-w-0">
                  {isAdmin && assignee ? (
                    <>
                      <Avatar name={assignee.name} colorClass={assignee.avatarColor} size="xs" />
                      <span className="truncate text-xs font-medium text-slate-600">
                        {assignee.name}
                      </span>
                    </>
                  ) : !isAdmin && onStatusChange ? (
                    <select
                      aria-label={`Change status for ${task.title}`}
                      value={task.status}
                      onChange={(event) => onStatusChange(task.id, event.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onOpenTask(task)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    {commentCount}
                  </button>
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                        aria-label={`Edit ${task.title}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        aria-label={`Delete ${task.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
