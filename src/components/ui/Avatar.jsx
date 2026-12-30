import { getInitials } from '../../utils/taskUtils';

const SIZE_CLASSES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
};

export function Avatar({ name, colorClass = 'bg-slate-600 text-white', size = 'sm' }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none ${colorClass} ${SIZE_CLASSES[size]}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
