import { AlertCircle, CheckCircle2, Clock, Loader2 } from 'lucide-react';

export function UserProgressCard({ userName, stats }) {
  const firstName = userName?.split(' ')[0] || 'there';

  return (
    <section
      aria-label="Personal task progress"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Welcome back, {firstName}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {stats.total === 0
              ? 'You have no tasks assigned right now.'
              : `You have completed ${stats.completed} of ${stats.total} assigned ${
                  stats.total === 1 ? 'task' : 'tasks'
                }.`}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-indigo-900 self-start sm:self-auto">
          <span className="text-2xl font-bold tracking-tight">{stats.completionRate}%</span>
          <span className="text-xs font-medium text-indigo-700 leading-tight">
            overall
            <br />
            progress
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={stats.completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Task completion progress"
        >
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${stats.completionRate}%` }}
          />
        </div>
      </div>

      {/* Quick Counts */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5">
          <Clock className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{stats.pending}</p>
            <p className="mt-0.5 text-xs text-slate-500">Pending</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5">
          <Loader2 className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{stats.inProgress}</p>
            <p className="mt-0.5 text-xs text-slate-500">In Progress</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <div>
            <p className="text-lg font-bold leading-none text-slate-900">{stats.completed}</p>
            <p className="mt-0.5 text-xs text-slate-500">Completed</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5">
          <AlertCircle
            className={`h-4 w-4 shrink-0 ${stats.overdue > 0 ? 'text-rose-600' : 'text-slate-400'}`}
            aria-hidden="true"
          />
          <div>
            <p
              className={`text-lg font-bold leading-none ${
                stats.overdue > 0 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {stats.overdue}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Overdue</p>
          </div>
        </div>
      </div>
    </section>
  );
}
