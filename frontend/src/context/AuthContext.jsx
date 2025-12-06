import { createContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ----------------------------------------------------
  // LOAD LOGGED-IN USER FROM COOKIE (accessToken)
  // ----------------------------------------------------
  const loadMe = async () => {
    try {
      const res = await api.get('/auth/me', { withCredentials: true });
      setUser(res.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMe();
  }, []);

  // ----------------------------------------------------
  // LOGIN
  // ----------------------------------------------------
  const login = async (payload) => {
    const res = await api.post('/auth/login', payload, { withCredentials: true });

    if (res.data?.user) {
      setUser(res.data.user);
    }

    return res;
  };

  // ----------------------------------------------------
  // REGISTER
  // ----------------------------------------------------
  const register = async (payload) => {
    const res = await api.post('/auth/register', payload, { withCredentials: true });

    if (res.data?.user) {
      setUser(res.data.user);
    }

    return res;
  };

  // ----------------------------------------------------
  // LOGOUT
  // ----------------------------------------------------
  const logout = async () => {
    await api.post('/auth/logout', {}, { withCredentials: true });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
