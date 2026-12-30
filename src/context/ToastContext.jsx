import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { generateId } from '../utils/taskUtils.js';

const ToastContext = createContext(null);

const AUTO_DISMISS_MS = 4000;

/**
 * Provides transient toast notifications and a polite aria-live announcement message.
 * @param {{ children: import('react').ReactNode }} props
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [announcement, setAnnouncement] = useState('');
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  /**
   * Displays a toast and triggers a polite screen-reader announcement.
   * @param {string} message
   * @param {'success' | 'info' | 'error'} [variant]
   */
  const notify = useCallback(
    (message, variant = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);

      // Re-trigger screen-reader announcements cleanly even for identical messages.
      setAnnouncement('');
      window.setTimeout(() => {
        setAnnouncement(message);
      }, 20);

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, AUTO_DISMISS_MS);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const value = useMemo(
    () => ({ toasts, announcement, notify, dismissToast }),
    [toasts, announcement, notify, dismissToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
