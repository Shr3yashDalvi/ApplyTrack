import { useEffect, useMemo, useState } from 'react';
import { getCurrentUser, login as loginRequest, logout as logoutRequest, register as registerRequest } from '../api/auth.js';
import { fetchCsrf } from '../api/auth.js';
import { setCsrfToken } from '../api/client.js';
import { resetSessionExpiry, setSessionExpiredHandler } from '../api/session.js';
import { queryClient } from '../lib/queryClient.js';
import { AuthContext } from './auth-context.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        await fetchCsrf();
        const currentUser = await getCurrentUser();
        if (active) setUser(currentUser);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setCsrfToken(null);
      queryClient.clear();
      setUser(null);
    });

    return () => setSessionExpiredHandler(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      async login(payload) {
        const nextUser = await loginRequest(payload);
        resetSessionExpiry();
        setUser(nextUser);
        return nextUser;
      },
      async register(payload) {
        const nextUser = await registerRequest(payload);
        resetSessionExpiry();
        setUser(nextUser);
        return nextUser;
      },
      async logout() {
        await logoutRequest();
        resetSessionExpiry();
        setCsrfToken(null);
        queryClient.clear();
        setUser(null);
      },
      setUser,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
