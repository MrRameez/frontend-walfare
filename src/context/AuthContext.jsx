import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService.js';
import { setAccessToken, setUnauthorizedHandler } from '../services/apiClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    let active = true;

    async function bootstrapSession() {
      try {
        const refreshed = await authService.refreshToken();
        if (!active) return;
        const token = refreshed?.accessToken || refreshed?.token;
        if (token) {
          setAccessToken(token);
          if (refreshed?.user) {
            setUser(refreshed.user);
          } else {
            const meData = await authService.getMe();
            if (active) setUser(meData?.user || meData);
          }
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrapSession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    const token = data?.accessToken || data?.token;
    if (token) setAccessToken(token);
    const authedUser = data?.user || null;
    setUser(authedUser);
    return authedUser;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await authService.register(payload);
    const token = data?.accessToken || data?.token;
    if (token) setAccessToken(token);
    const authedUser = data?.user || null;
    setUser(authedUser);
    return authedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session regardless of server response
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const refreshProfile = useCallback(async () => {
    const data = await authService.getMe();
    const nextUser = data?.user || data;
    setUser(nextUser);
    return nextUser;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const data = await authService.updateProfile(payload);
    const nextUser = data?.user || data;
    setUser(nextUser);
    return nextUser;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
    }),
    [user, loading, login, register, logout, refreshProfile, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
