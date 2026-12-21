import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY, UNAUTHORIZED_EVENT, loginUser, registerUser } from '../services/api';

const AuthContext = createContext(null);
const USER_KEY = 'shopnest_user';

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  // For this assignment the JWT is kept in localStorage. In production, prefer an
  // httpOnly cookie set by the server, which scripts cannot read.
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(loadUser);

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser || null));
    setToken(nextToken);
    setUser(nextUser || null);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  const login = useCallback(
    async (credentials) => {
      const result = await loginUser(credentials);
      if (!result.token) throw new Error('Login succeeded but the server did not return a token.');
      saveSession(result.token, result.user || { email: credentials.email });
    },
    [saveSession]
  );

  const register = useCallback(
    async (details) => {
      const result = await registerUser(details);
      if (result.token) {
        saveSession(result.token, result.user || { name: details.name, email: details.email });
        return;
      }
      // Some backends only return the new user from /register, so sign in straight away.
      await login({ email: details.email, password: details.password });
    },
    [login, saveSession]
  );

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, register, logout }),
    [token, user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
