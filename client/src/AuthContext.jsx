import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session on load.
    api
      .get('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(username, password, remember) {
    const d = await api.post('/auth/login', { username, password, remember });
    setUser(d.user);
    return d.user;
  }

  async function register(payload) {
    const d = await api.post('/auth/register', payload);
    setUser(d.user);
    return d.user;
  }

  async function guest() {
    const d = await api.post('/auth/guest');
    setUser(d.user);
    return d.user;
  }

  async function logout() {
    try { await api.post('/auth/logout'); } catch (_) {}
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, setUser, login, register, guest, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
