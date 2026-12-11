import { createContext, useContext, useMemo, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('bh_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('bh_token'));
  const [loading, setLoading] = useState(!!localStorage.getItem('bh_token'));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/api/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('bh_user', JSON.stringify(res.data));
      })
      .catch(() => {
        localStorage.removeItem('bh_token');
        localStorage.removeItem('bh_user');
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    localStorage.setItem('bh_token', data.token);
    setToken(data.token);
    const me = await api.get('/api/auth/me');
    localStorage.setItem('bh_user', JSON.stringify(me.data));
    setUser(me.data);
    return data;
  };

  const applyToken = (jwt) => {
    localStorage.setItem('bh_token', jwt);
    setToken(jwt);
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      /* ignore */
    }
    localStorage.removeItem('bh_token');
    localStorage.removeItem('bh_user');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, token, loading, login, logout, applyToken, isAuthenticated: !!token }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}