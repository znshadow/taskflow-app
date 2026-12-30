import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { computeTaskStats, filterTasks, sortTasks } from '../../utils/taskUtils.js';
import { Button } from '../ui/Button.jsx';
import { SummaryCards } from '../tasks/SummaryCards.jsx';
import { TaskFilters } from '../tasks/TaskFilters.jsx';
import { TaskList } from '../tasks/TaskList.jsx';

const INITIAL_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  assignedTo: 'All',
};

export function AdminDashboard({
  tasks,
  memberUsers,
  userMap,
  onCreateTask,
  onOpenTask,
  onEditTask,
  onDeleteTask,
}) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('dueDate');

  const stats = useMemo(() => computeTaskStats(tasks), [tasks]);

  const filteredTasks = useMemo(
    () => sortTasks(filterTasks(tasks, filters), sortBy),
    [tasks, filters, sortBy]
  );

  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const hasFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.assignedTo !== 'All';

  return (
    <div className="space-y-6">
      {/* Intro row */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Overview</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Track team workload, assign tasks, and reply to updates in one place.
        </p>
      </div>

      {/* Summary Cards */}
      <SummaryCards
        stats={stats}
        activeStatus={filters.status}
        onSelectStatus={(status) => updateFilters({ status })}
      />

      {/* Search, Filters & Sort */}
      <TaskFilters
        filters={filters}
        sortBy={sortBy}
        onChange={updateFilters}
        onSortChange={setSortBy}
        onReset={resetFilters}
        users={memberUsers}
        showAssigneeFilter
      />

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          Showing {filteredTasks.length} of {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </span>
        {filters.status !== 'All' && (
          <span>
            Status: <strong className="text-slate-700">{filters.status}</strong>
          </span>
        )}
      </div>

      {/* Task List */}
      <TaskList
        tasks={filteredTasks}
        userMap={userMap}
        isAdmin
        onOpenTask={onOpenTask}
        onEditTask={onEditTask}
        onDeleteTask={onDeleteTask}
        emptyTitle={hasFilters ? 'No matching tasks' : 'No tasks yet'}
        emptyDescription={
          hasFilters
            ? 'No tasks match your current search or filter selection.'
            : 'Create your first task and assign it to a team member to get started.'
        }
        emptyAction={
          hasFilters ? (
            <Button variant="secondary" onClick={resetFilters}>
              Clear filters
            </Button>
          ) : (
            <Button onClick={onCreateTask}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create task
            </Button>
          )
        }
      />
    </div>
  );
}
