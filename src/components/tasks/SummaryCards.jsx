import { AlertCircle, CheckCircle2, Clock, Layers, Loader2 } from 'lucide-react';

const CARD_CONFIG = [
  {
    key: 'total',
    label: 'Total Tasks',
    filterValue: 'All',
    icon: Layers,
    iconBg: 'bg-indigo-50 text-indigo-600',
    ringActive: 'ring-2 ring-indigo-500 border-indigo-200',
  },
  {
    key: 'pending',
    label: 'Pending',
    filterValue: 'Pending',
    icon: Clock,
    iconBg: 'bg-amber-50 text-amber-600',
    ringActive: 'ring-2 ring-amber-500 border-amber-200',
  },
  {
    key: 'inProgress',
    label: 'In Progress',
    filterValue: 'In Progress',
    icon: Loader2,
    iconBg: 'bg-blue-50 text-blue-600',
    ringActive: 'ring-2 ring-blue-500 border-blue-200',
  },
  {
    key: 'completed',
    label: 'Completed',
    filterValue: 'Completed',
    icon: CheckCircle2,
    iconBg: 'bg-emerald-50 text-emerald-600',
    ringActive: 'ring-2 ring-emerald-500 border-emerald-200',
  },
  {
    key: 'overdue',
    label: 'Overdue',
    filterValue: 'Overdue',
    icon: AlertCircle,
    iconBg: 'bg-rose-50 text-rose-600',
    ringActive: 'ring-2 ring-rose-500 border-rose-200',
  },
];

export function SummaryCards({ stats, activeStatus, onSelectStatus }) {
  return (
    <section
      aria-label="Task summary"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4"
    >
      {CARD_CONFIG.map((card) => {
        const { key, label, filterValue, iconBg, ringActive } = card;
        const Icon = card.icon;
        const value = stats[key] ?? 0;
        const isActive = activeStatus === filterValue;
        const isOverdueWarning = key === 'overdue' && value > 0;

        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelectStatus(isActive && filterValue !== 'All' ? 'All' : filterValue)}
            className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 text-left shadow-xs transition-all hover:shadow-md cursor-pointer ${
              isActive ? ringActive : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 sm:text-sm">{label}</span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span
                className={`text-2xl font-bold tracking-tight sm:text-3xl ${
                  isOverdueWarning ? 'text-rose-600' : 'text-slate-900'
                }`}
              >
                {value}
              </span>
              {key === 'total' && stats.total > 0 && (
                <span className="text-xs font-medium text-emerald-700">
                  {stats.completionRate}% done
                </span>
              )}
              {isOverdueWarning && (
                <span className="text-xs font-medium text-rose-600">Needs attention</span>
              )}
            </div>
          </button>
        );
      })}
    </section>
  );
}
