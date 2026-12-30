import { useMemo, useState } from 'react';
import { ROLES } from './constants/taskConstants.js';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { TaskProvider, useTasks } from './context/TaskContext.jsx';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import { SignInView } from './components/auth/SignInView.jsx';
import { AppShell } from './components/layout/AppShell.jsx';
import { AdminDashboard } from './components/dashboard/AdminDashboard.jsx';
import { UserDashboard } from './components/dashboard/UserDashboard.jsx';
import { TaskFormModal } from './components/tasks/TaskFormModal.jsx';
import { TaskDetailPanel } from './components/tasks/TaskDetailPanel.jsx';
import { ConfirmDialog } from './components/ui/ConfirmDialog.jsx';
import { ToastRegion } from './components/ui/ToastRegion.jsx';

/** @type {import('./types/jsdocTypes.js').DialogState} */
const CLOSED_DIALOG = { type: 'none' };

function TaskManagerApp() {
  const { memberUsers, userMap, currentUser, authStorageError, clearAuthStorageError } = useAuth();
  const {
    tasks,
    taskStorageError,
    clearTaskStorageError,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    addComment,
  } = useTasks();
  const { notify } = useToast();

  // Single discriminated dialog state guarantees at most one task dialog/panel is open at a time.
  const [dialog, setDialog] = useState(CLOSED_DIALOG);

  const activeTask = useMemo(() => {
    if (!('taskId' in dialog)) return null;
    return tasks.find((task) => task.id === dialog.taskId) || null;
  }, [tasks, dialog]);

  if (!currentUser) {
    return <SignInView />;
  }

  const isAdmin = currentUser.role === ROLES.ADMIN;
  const storageWarning = taskStorageError || authStorageError;

  const closeDialog = () => setDialog(CLOSED_DIALOG);

  const handleDismissStorageWarning = () => {
    clearTaskStorageError();
    clearAuthStorageError();
  };

  const handleOpenCreate = () => {
    setDialog({ type: 'create' });
  };

  const handleOpenDetail = (task) => {
    setDialog({ type: 'detail', taskId: task.id });
  };

  const handleOpenEdit = (task) => {
    setDialog({ type: 'edit', taskId: task.id });
  };

  const handleRequestDelete = (task) => {
    setDialog({ type: 'delete', taskId: task.id });
  };

  const handleFormSubmit = (formData) => {
    if (dialog.type === 'edit' && activeTask) {
      const result = updateTask(activeTask.id, formData);
      if (result.ok) {
        notify(`Task "${result.task.title}" updated.`);
      } else {
        notify(result.error || 'Could not update task.', 'error');
      }
      return result;
    }

    const result = createTask(formData);
    if (result.ok) {
      notify(`Task "${result.task.title}" created.`);
    } else {
      notify(result.error || 'Could not create task.', 'error');
    }
    return result;
  };

  const handleStatusChange = (taskId, status) => {
    const result = updateTaskStatus(taskId, status);
    if (result.ok) {
      notify(`Status updated to ${status}.`, 'info');
    } else {
      notify(result.error || 'Could not update task status.', 'error');
    }
    return result;
  };

  const handleConfirmDelete = () => {
    if (dialog.type !== 'delete' || !activeTask) return;
    const title = activeTask.title;
    const result = deleteTask(activeTask.id);
    if (result.ok) {
      notify(`Task "${title}" deleted.`);
    } else {
      notify(result.error || 'Could not delete task.', 'error');
    }
  };

  const handleAddComment = (taskId, message) => {
    const result = addComment(taskId, message);
    if (result.ok) {
      notify('Comment posted.');
    } else {
      notify(result.error || 'Could not post comment.', 'error');
    }
    return result;
  };

  return (
    <AppShell
      onCreateTask={handleOpenCreate}
      onAccountSwitched={closeDialog}
      storageWarning={storageWarning}
      onDismissStorageWarning={handleDismissStorageWarning}
    >
      {isAdmin ? (
        <AdminDashboard
          tasks={tasks}
          memberUsers={memberUsers}
          userMap={userMap}
          onCreateTask={handleOpenCreate}
          onOpenTask={handleOpenDetail}
          onEditTask={handleOpenEdit}
          onDeleteTask={handleRequestDelete}
        />
      ) : (
        <UserDashboard
          currentUser={currentUser}
          tasks={tasks}
          userMap={userMap}
          onOpenTask={handleOpenDetail}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Task Details & Discussion Panel */}
      <TaskDetailPanel
        task={dialog.type === 'detail' ? activeTask : null}
        isOpen={dialog.type === 'detail' && Boolean(activeTask)}
        onClose={closeDialog}
        userMap={userMap}
        currentUser={currentUser}
        onStatusChange={handleStatusChange}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
        onAddComment={handleAddComment}
      />

      {/* Create / Edit Task Modal (Admin) */}
      {isAdmin && (
        <TaskFormModal
          isOpen={dialog.type === 'create' || (dialog.type === 'edit' && Boolean(activeTask))}
          onClose={closeDialog}
          task={dialog.type === 'edit' ? activeTask : null}
          users={memberUsers}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Confirmation Dialog (Admin) */}
      {isAdmin && (
        <ConfirmDialog
          isOpen={dialog.type === 'delete' && Boolean(activeTask)}
          onClose={closeDialog}
          onConfirm={handleConfirmDelete}
          title="Delete task?"
          message={
            activeTask
              ? `Are you sure you want to permanently delete "${activeTask.title}" and all of its comments? This action cannot be undone.`
              : ''
          }
          confirmLabel="Delete task"
        />
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <ToastProvider>
          <TaskManagerApp />
          <ToastRegion />
        </ToastProvider>
      </TaskProvider>
    </AuthProvider>
  );
}
