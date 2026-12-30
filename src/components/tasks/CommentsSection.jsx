import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { ROLES } from '../../constants/taskConstants';
import { formatTimestamp } from '../../utils/taskUtils';
import { Avatar } from '../ui/Avatar';
import { RoleBadge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function CommentsSection({ comments = [], userMap, currentUser, onAddComment }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submitComment = () => {
    if (!message.trim()) {
      setError('Please write a message before posting.');
      return;
    }
    const result = onAddComment(message);
    if (result && result.ok === false) {
      setError(result.error || 'Could not post comment.');
      return;
    }
    setMessage('');
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitComment();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      submitComment();
    }
  };

  return (
    <section aria-labelledby="comments-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <h3
          id="comments-heading"
          className="flex items-center gap-2 text-sm font-semibold text-slate-900"
        >
          <MessageSquare className="h-4 w-4 text-slate-500" aria-hidden="true" />
          Discussion
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            {comments.length}
          </span>
        </h3>
      </div>

      {/* Comment Thread */}
      {comments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center">
          <p className="text-sm font-medium text-slate-600">No comments yet</p>
          <p className="mt-0.5 text-xs text-slate-400">
            Start a discussion or ask a question about this task below.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => {
            const author = userMap[comment.authorId];
            const isAdminReply = comment.authorRole === ROLES.ADMIN;

            return (
              <li
                key={comment.id}
                className={`rounded-xl border p-3.5 ${
                  isAdminReply ? 'border-indigo-100 bg-indigo-50/40' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Avatar
                    name={comment.authorName}
                    colorClass={
                      author?.avatarColor ||
                      (isAdminReply ? 'bg-indigo-600 text-white' : 'bg-teal-600 text-white')
                    }
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-slate-900">
                          {comment.authorName}
                        </span>
                        <RoleBadge role={comment.authorRole} />
                      </div>
                      <time dateTime={comment.createdAt} className="text-xs text-slate-400">
                        {formatTimestamp(comment.createdAt)}
                      </time>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                      {comment.message}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Reply Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
      >
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
          <span>Commenting as</span>
          <span className="font-semibold text-slate-800">{currentUser?.name}</span>
          {currentUser?.role && <RoleBadge role={currentUser.role} />}
        </div>
        <label htmlFor="comment-input" className="sr-only">
          Add a comment or reply
        </label>
        <textarea
          id="comment-input"
          rows={3}
          value={message}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            setMessage(event.target.value);
            if (error) setError('');
          }}
          placeholder={
            currentUser?.role === ROLES.ADMIN
              ? 'Write feedback, guidance, or a reply...'
              : 'Ask a question or share a progress update...'
          }
          aria-describedby="comment-shortcut-hint"
          className={`block w-full resize-y rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:-outline-offset-1 ${
            error
              ? 'border-rose-300 focus:outline-rose-500'
              : 'border-slate-300 focus:border-indigo-500 focus:outline-indigo-600'
          }`}
        />
        {error && (
          <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
            {error}
          </p>
        )}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span id="comment-shortcut-hint" className="text-[11px] text-slate-400">
            Press Ctrl+Enter (Cmd+Enter on Mac) to post
          </span>
          <Button type="submit" size="sm">
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Post comment
          </Button>
        </div>
      </form>
    </section>
  );
}
