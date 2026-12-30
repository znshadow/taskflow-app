import { useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLES } from '../../constants/taskConstants.js';
import { Avatar } from '../ui/Avatar.jsx';
import { RoleBadge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { AccountSwitcher } from './AccountSwitcher.jsx';

export function AppShell({
  children,
  onCreateTask,
  onAccountSwitched,
  storageWarning = null,
  onDismissStorageWarning,
}) {
  const { users, currentUser, switchAccount, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = currentUser?.role === ROLES.ADMIN;

  const handleQuickSwitch = (userId) => {
    switchAccount(userId);
    setMobileMenuOpen(false);
    if (onAccountSwitched) onAccountSwitched();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white">
            <CheckSquare className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">TaskFlow</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Workspace
        </p>
        <div className="mt-2 space-y-1">
          <div className="flex items-center gap-3 rounded-xl bg-slate-800 px-3 py-2.5 text-sm font-medium text-white">
            <LayoutDashboard className="h-4.5 w-4.5 text-indigo-400" aria-hidden="true" />
            <span>{isAdmin ? 'Admin Dashboard' : 'My Tasks'}</span>
          </div>
        </div>

        {/* Demo account quick switcher inside sidebar */}
        <div className="mt-8">
          <p className="flex items-center gap-1.5 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Switch Account
          </p>
          <div className="mt-2 space-y-1">
            {users.map((user) => {
              const isActive = user.id === currentUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleQuickSwitch(user.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600/20 text-white ring-1 ring-inset ring-indigo-400/40'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <Avatar name={user.name} colorClass={user.avatarColor} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{user.name}</p>
                    <p className="truncate text-[11px] text-slate-400">{user.role}</p>
                  </div>
                  {isActive && (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-indigo-400"
                      aria-label="Active account"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Signed-in User Footer */}
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3">
          <Avatar name={currentUser.name} colorClass={currentUser.avatarColor} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{currentUser.name}</p>
            <p className="truncate text-xs text-slate-400">
              {currentUser.role} · {currentUser.email}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                  {isAdmin ? 'Admin Dashboard' : 'My Assigned Tasks'}
                </h1>
                <span className="hidden sm:inline-flex">
                  <RoleBadge role={currentUser.role} />
                </span>
              </div>
              <p className="truncate text-xs text-slate-500 sm:hidden">
                {currentUser.name} · {currentUser.role}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            {isAdmin && onCreateTask && (
              <Button onClick={onCreateTask} size="sm" className="sm:px-3.5 sm:py-2 sm:text-sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">New Task</span>
                <span className="sm:hidden">New</span>
              </Button>
            )}
            <AccountSwitcher onSwitch={onAccountSwitched} />
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {storageWarning && (
            <div
              role="alert"
              className="mb-5 flex items-start justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <p>{storageWarning}</p>
              </div>
              {onDismissStorageWarning && (
                <button
                  type="button"
                  onClick={onDismissStorageWarning}
                  className="shrink-0 rounded-lg p-1 text-amber-700 hover:bg-amber-100 cursor-pointer"
                  aria-label="Dismiss storage warning"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
