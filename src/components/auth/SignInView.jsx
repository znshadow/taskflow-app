import { useState } from 'react';
import { ArrowRight, CheckSquare, Mail, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLES } from '../../constants/taskConstants.js';
import { Avatar } from '../ui/Avatar.jsx';
import { RoleBadge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';

export function SignInView() {
  const { users, signInByEmail, authStorageError } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim()) {
      setError('Please enter a demo account email address.');
      return;
    }
    const result = signInByEmail(email);
    if (!result.ok) {
      setError(result.error);
    } else {
      setError('');
    }
  };

  const handleQuickSelect = (userEmail) => {
    setError('');
    signInByEmail(userEmail);
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left Intro Column */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-indigo-600 px-3.5 py-2 text-white shadow-sm">
              <CheckSquare className="h-5 w-5" aria-hidden="true" />
              <span className="text-base font-bold tracking-tight">TaskFlow</span>
            </div>
            <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Simple task tracking for teams that ship.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Sign in with a demo account to explore the Admin and User dashboards.
              Everything—tasks, status updates, comments, and your session—persists locally in your
              browser.
            </p>
            <div className="mt-6 space-y-2.5 text-sm text-slate-600">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                <span>Admin can create, edit, assign, filter, and delete tasks.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <User className="h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                <span>Users track assigned tasks, update status, and discuss work.</span>
              </div>
            </div>
          </div>

          {/* Right Sign-in Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
              <h2 className="text-lg font-semibold text-slate-900">Choose a demo account</h2>
              <p className="mt-1 text-sm text-slate-500">
                Select an account below for one-click access, or enter its email manually.
              </p>

              <div className="mt-5 space-y-2.5">
                {users.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleQuickSelect(user.email)}
                    className="group flex w-full items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-all hover:border-indigo-300 hover:bg-indigo-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <Avatar name={user.name} colorClass={user.avatarColor} size="md" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-900 truncate">{user.name}</span>
                          <RoleBadge role={user.role} />
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {user.email} · {user.title}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Or enter email
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-3">
                <div>
                  <label htmlFor="demo-email" className="sr-only">
                    Demo account email
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="demo-email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (error) setError('');
                      }}
                      placeholder="admin@example.com, alex@example.com, or sam@example.com"
                      autoComplete="email"
                      className={`block w-full rounded-xl border bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:-outline-offset-1 ${
                        error
                          ? 'border-rose-300 focus:outline-rose-500'
                          : 'border-slate-300 focus:border-indigo-500 focus:outline-indigo-600'
                      }`}
                    />
                  </div>
                  {error && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                      {error}
                    </p>
                  )}
                </div>

                <Button type="submit" size="lg" className="w-full">
                  Sign in to dashboard
                </Button>
              </form>

              <p className="mt-5 text-center text-xs text-slate-400">
                Demo mode — no password required. Seeded roles: {ROLES.ADMIN} &amp; {ROLES.USER}.
              </p>

              {authStorageError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
                >
                  {authStorageError}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
