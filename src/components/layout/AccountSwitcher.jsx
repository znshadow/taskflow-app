import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, LogOut, Repeat } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { RoleBadge } from '../ui/Badge.jsx';

export function AccountSwitcher({ onSwitch }) {
  const { users, currentUser, switchAccount, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  if (!currentUser) return null;

  const handleSelect = (userId) => {
    switchAccount(userId);
    setOpen(false);
    if (onSwitch) onSwitch();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Avatar name={currentUser.name} colorClass={currentUser.avatarColor} size="sm" />
        <div className="hidden min-w-0 sm:block">
          <div className="flex items-center gap-1.5">
            <span className="max-w-[120px] truncate text-sm font-semibold text-slate-900">
              {currentUser.name}
            </span>
            <RoleBadge role={currentUser.role} />
          </div>
          <p className="truncate text-[11px] text-slate-500">{currentUser.email}</p>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-72 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-200"
        >
          <div className="border-b border-slate-100 px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
              Switch demo account
            </p>
          </div>
          <div className="p-1.5">
            {users.map((user) => {
              const isCurrent = user.id === currentUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect(user.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    isCurrent ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <Avatar name={user.name} colorClass={user.avatarColor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-slate-900">
                        {user.name}
                      </span>
                      <RoleBadge role={user.role} />
                    </div>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  {isCurrent && (
                    <Check className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
          <div className="border-t border-slate-100 p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                signOut();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
