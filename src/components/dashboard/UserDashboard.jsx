import { useMemo, useState } from 'react';
import { computeTaskStats, filterTasks, sortTasks } from '../../utils/taskUtils.js';
import { Button } from '../ui/Button.jsx';
import { TaskFilters } from '../tasks/TaskFilters.jsx';
import { TaskList } from '../tasks/TaskList.jsx';
import { UserProgressCard } from '../tasks/UserProgressCard.jsx';

const INITIAL_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  assignedTo: 'All',
};

export function UserDashboard({ currentUser, tasks, userMap, onOpenTask, onStatusChange }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('dueDate');

  const myTasks = useMemo(
    () => tasks.filter((task) => task.assignedTo === currentUser.id),
    [tasks, currentUser.id]
  );

  const stats = useMemo(() => computeTaskStats(myTasks), [myTasks]);

  const filteredTasks = useMemo(
    () => sortTasks(filterTasks(myTasks, filters), sortBy),
    [myTasks, filters, sortBy]
  );

  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const hasFilters =
    filters.search.trim() !== '' || filters.status !== 'All' || filters.priority !== 'All';

  return (
    <div className="space-y-6">
      {/* Personal Progress Card */}
      <UserProgressCard userName={currentUser.name} stats={stats} />

      {/* Search, Filters & Sort */}
      <TaskFilters
        filters={filters}
        sortBy={sortBy}
        onChange={updateFilters}
        onSortChange={setSortBy}
        onReset={resetFilters}
        showAssigneeFilter={false}
      />

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          Showing {filteredTasks.length} of {myTasks.length} assigned{' '}
          {myTasks.length === 1 ? 'task' : 'tasks'}
        </span>
        <span className="hidden sm:inline text-slate-400">
          Select a task to view details and reply to comments
        </span>
      </div>

      {/* Assigned Tasks */}
      <TaskList
        tasks={filteredTasks}
        userMap={userMap}
        isAdmin={false}
        onOpenTask={onOpenTask}
        onStatusChange={onStatusChange}
        emptyTitle={hasFilters ? 'No matching assigned tasks' : 'No tasks assigned to you'}
        emptyDescription={
          hasFilters
            ? 'Try clearing your search or status filter to see all your tasks.'
            : 'When an admin assigns a task to you, it will appear right here.'
        }
        emptyAction={
          hasFilters ? (
            <Button variant="secondary" onClick={resetFilters}>
              Clear filters
            </Button>
          ) : null
        }
      />
    </div>
  );
}
