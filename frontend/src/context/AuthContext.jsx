import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const getHomeRouteForRole = (type) => {
  if (type === 'renter') return '/renter';
  if (type === 'owner') return '/owner';
  if (type === 'admin') return '/admin';
  return '/';
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('rentease_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('rentease_token') || null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('rentease_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('rentease_token', nextToken);
    localStorage.setItem('rentease_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('rentease_token');
    localStorage.removeItem('rentease_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('rentease_token');
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const res = await api.get('/user/me');
      const freshUser = res.data.data;
      localStorage.setItem('rentease_user', JSON.stringify(freshUser));
      setUser(freshUser);
      return freshUser;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const res = await api.post('/user/login', { email, password });
    const { token: nextToken, user: nextUser } = res.data.data;
    saveSession(nextToken, nextUser);
    return nextUser;
  };

  const register = async (payload) => {
    const res = await api.post('/user/register', payload);
    const { token: nextToken, user: nextUser } = res.data.data;
    saveSession(nextToken, nextUser);
    return { user: nextUser, message: res.data.message };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
