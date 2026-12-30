import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ROLES, STORAGE_KEYS } from '../constants/taskConstants.js';
import {
  loadInitialSessionId,
  loadInitialUsers,
  parseSessionStorageEvent,
  parseUsersStorageEvent,
  removeStorage,
  writeStorage,
} from '../utils/storage.js';

const AuthContext = createContext(null);

/**
 * Manages seeded users, active signed-in session, storage errors, and cross-tab session sync.
 * @param {{ children: import('react').ReactNode }} props
 */
export function AuthProvider({ children }) {
  const [initialUsersLoad] = useState(() => loadInitialUsers());
  const [users, setUsers] = useState(initialUsersLoad.users);
  const [currentUserId, setCurrentUserId] = useState(() => {
    const savedId = loadInitialSessionId();
    return initialUsersLoad.users.some((user) => user.id === savedId) ? savedId : null;
  });
  const [authStorageError, setAuthStorageError] = useState(initialUsersLoad.error);
  const isFirstSessionEffect = useRef(true);

  useEffect(() => {
    // Skip re-writing on mount to preserve initial load result cleanly.
    if (isFirstSessionEffect.current) {
      isFirstSessionEffect.current = false;
      return;
    }

    const result = currentUserId
      ? writeStorage(STORAGE_KEYS.SESSION, currentUserId)
      : removeStorage(STORAGE_KEYS.SESSION);

    setAuthStorageError(result.ok ? null : result.error || null);
  }, [currentUserId]);

  useEffect(() => {
    const handleStorageEvent = (event) => {
      if (event.key === STORAGE_KEYS.USERS) {
        const nextUsers = parseUsersStorageEvent(event.newValue);
        if (nextUsers) {
          setUsers(nextUsers);
          setCurrentUserId((prevId) =>
            prevId && nextUsers.some((user) => user.id === prevId) ? prevId : null
          );
        }
      } else if (event.key === STORAGE_KEYS.SESSION) {
        const nextSessionId = parseSessionStorageEvent(event.newValue);
        setCurrentUserId((prevId) => {
          if (!nextSessionId) return null;
          if (users.some((user) => user.id === nextSessionId)) {
            return nextSessionId;
          }
          return prevId;
        });
      }
    };

    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, [users]);

  const currentUser = useMemo(
    () => users.find((user) => user.id === currentUserId) || null,
    [users, currentUserId]
  );

  const memberUsers = useMemo(() => users.filter((user) => user.role === ROLES.USER), [users]);

  const userMap = useMemo(() => {
    /** @type {Record<string, import('../types/jsdocTypes.js').User>} */
    const map = {};
    for (const user of users) {
      map[user.id] = user;
    }
    return map;
  }, [users]);

  /**
   * Signs in a demo user matching the provided email.
   * @param {string} email
   * @returns {import('../types/jsdocTypes.js').ActionResult}
   */
  const signInByEmail = useCallback(
    (email) => {
      const normalized = email.trim().toLowerCase();
      const match = users.find((user) => user.email.toLowerCase() === normalized);
      if (!match) {
        return {
          ok: false,
          error:
            'No demo account found for that email. Try admin@example.com, alex@example.com, or sam@example.com.',
        };
      }
      setCurrentUserId(match.id);
      return { ok: true, user: match };
    },
    [users]
  );

  /**
   * Switches the active demo session to another existing user ID.
   * @param {string} userId
   * @returns {import('../types/jsdocTypes.js').ActionResult}
   */
  const switchAccount = useCallback(
    (userId) => {
      const match = users.find((user) => user.id === userId);
      if (!match) {
        return { ok: false, error: 'Selected account does not exist.' };
      }
      setCurrentUserId(match.id);
      return { ok: true, user: match };
    },
    [users]
  );

  const signOut = useCallback(() => {
    setCurrentUserId(null);
  }, []);

  const clearAuthStorageError = useCallback(() => {
    setAuthStorageError(null);
  }, []);

  const value = useMemo(
    () => ({
      users,
      memberUsers,
      userMap,
      currentUser,
      authStorageError,
      clearAuthStorageError,
      signInByEmail,
      switchAccount,
      signOut,
    }),
    [
      users,
      memberUsers,
      userMap,
      currentUser,
      authStorageError,
      clearAuthStorageError,
      signInByEmail,
      switchAccount,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
