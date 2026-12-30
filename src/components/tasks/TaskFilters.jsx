import { ArrowUpDown, RotateCcw, Search } from 'lucide-react';
import { PRIORITIES, SORT_OPTIONS, STATUSES } from '../../constants/taskConstants.js';

export function TaskFilters({
  filters,
  sortBy,
  onChange,
  onSortChange,
  onReset,
  users = [],
  showAssigneeFilter = false,
}) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    (showAssigneeFilter && filters.assignedTo !== 'All');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="task-search"
            type="search"
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Search by title or description..."
            className="block w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-2 focus:-outline-offset-1 focus:outline-indigo-600"
          />
        </div>

        {/* Select Filters & Sort */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(event) => onChange({ status: event.target.value })}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-2 focus:-outline-offset-1 focus:outline-indigo-600 cursor-pointer"
          >
            <option value="All">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
            <option value="Overdue">Overdue</option>
          </select>

          <label htmlFor="filter-priority" className="sr-only">
            Filter by priority
          </label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={(event) => onChange({ priority: event.target.value })}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-2 focus:-outline-offset-1 focus:outline-indigo-600 cursor-pointer"
          >
            <option value="All">All priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority} priority
              </option>
            ))}
          </select>

          {showAssigneeFilter && (
            <>
              <label htmlFor="filter-assignee" className="sr-only">
                Filter by assigned user
              </label>
              <select
                id="filter-assignee"
                value={filters.assignedTo}
                onChange={(event) => onChange({ assignedTo: event.target.value })}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-2 focus:-outline-offset-1 focus:outline-indigo-600 cursor-pointer"
              >
                <option value="All">All assignees</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </>
          )}

          {/* Sort selector */}
          <div className="relative flex items-center">
            <label htmlFor="sort-tasks" className="sr-only">
              Sort tasks
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            <select
              id="sort-tasks"
              value={sortBy}
              onChange={(event) => onSortChange(event.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-8 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-2 focus:-outline-offset-1 focus:outline-indigo-600 cursor-pointer"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  Sort: {option.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
