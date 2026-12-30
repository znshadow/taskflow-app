import { useState } from 'react';
import { PRIORITIES, STATUSES } from '../../constants/taskConstants.js';
import { getTodayKey } from '../../utils/taskUtils.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

function getInitialFormState(task, defaultAssigneeId) {
  if (task) {
    return {
      title: task.title || '',
      description: task.description || '',
      assignedTo: task.assignedTo || defaultAssigneeId,
      priority: task.priority || 'Medium',
      dueDate: task.dueDate || getTodayKey(),
      status: task.status || 'Pending',
    };
  }
  return {
    title: '',
    description: '',
    assignedTo: defaultAssigneeId,
    priority: 'Medium',
    dueDate: getTodayKey(),
    status: 'Pending',
  };
}

function TaskFormContent({ task, users, onSubmit, onClose }) {
  const defaultAssigneeId = users[0]?.id || '';
  const isEditing = Boolean(task);

  const [form, setForm] = useState(() => getInitialFormState(task, defaultAssigneeId));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Task title is required.';
    } else if (form.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    }

    if (!form.description.trim()) {
      nextErrors.description = 'Please add a short description so the assignee has context.';
    }

    if (!form.assignedTo) {
      nextErrors.assignedTo = 'Please assign this task to a team member.';
    }

    if (!form.dueDate) {
      nextErrors.dueDate = 'Due date is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    const result = onSubmit(form);
    if (result && result.ok === false) {
      setSubmitError(result.error || 'Could not save task.');
      return;
    }
    onClose();
  };

  const inputBase =
    'mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:-outline-offset-1';
  const okBorder = 'border-slate-300 focus:border-indigo-500 focus:outline-indigo-600';
  const errBorder = 'border-rose-300 focus:border-rose-500 focus:outline-rose-500';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {submitError}
        </div>
      )}
      <div>
        <label htmlFor="task-title" className="block text-sm font-medium text-slate-700">
          Title <span className="text-rose-500">*</span>
        </label>
        <input
          id="task-title"
          data-autofocus
          type="text"
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
          placeholder="e.g., Update pricing page hero copy"
          className={`${inputBase} ${errors.title ? errBorder : okBorder}`}
        />
        {errors.title && (
          <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="task-description" className="block text-sm font-medium text-slate-700">
          Description <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="task-description"
          rows={3}
          value={form.description}
          onChange={(event) => updateField('description', event.target.value)}
          placeholder="Describe what needs to be done and any acceptance criteria..."
          className={`${inputBase} resize-y ${errors.description ? errBorder : okBorder}`}
        />
        {errors.description && (
          <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
            {errors.description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="task-assignee" className="block text-sm font-medium text-slate-700">
            Assigned user <span className="text-rose-500">*</span>
          </label>
          <select
            id="task-assignee"
            value={form.assignedTo}
            onChange={(event) => updateField('assignedTo', event.target.value)}
            className={`${inputBase} cursor-pointer ${errors.assignedTo ? errBorder : okBorder}`}
          >
            <option value="">Select a user</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
          {errors.assignedTo && (
            <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
              {errors.assignedTo}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700">
            Due date <span className="text-rose-500">*</span>
          </label>
          <input
            id="task-due-date"
            type="date"
            value={form.dueDate}
            onChange={(event) => updateField('dueDate', event.target.value)}
            className={`${inputBase} ${errors.dueDate ? errBorder : okBorder}`}
          />
          {errors.dueDate && (
            <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
              {errors.dueDate}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700">
            Priority
          </label>
          <select
            id="task-priority"
            value={form.priority}
            onChange={(event) => updateField('priority', event.target.value)}
            className={`${inputBase} cursor-pointer ${okBorder}`}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="task-status" className="block text-sm font-medium text-slate-700">
            Status
          </label>
          <select
            id="task-status"
            value={form.status}
            onChange={(event) => updateField('status', event.target.value)}
            className={`${inputBase} cursor-pointer ${okBorder}`}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{isEditing ? 'Save changes' : 'Create task'}</Button>
      </div>
    </form>
  );
}

export function TaskFormModal({ isOpen, onClose, task, users, onSubmit }) {
  const isEditing = Boolean(task);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit task' : 'Create new task'}
      description={
        isEditing
          ? 'Update the task details, assignee, or schedule.'
          : 'Assign a task with priority, due date, and clear context.'
      }
      maxWidth="max-w-xl"
    >
      {isOpen && (
        <TaskFormContent
          key={task ? task.id : 'new-task'}
          task={task}
          users={users}
          onSubmit={onSubmit}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
