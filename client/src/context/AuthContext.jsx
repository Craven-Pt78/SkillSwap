import { createContext, useContext, useEffect, useState } from 'react';
import { api, saveTokens, clearTokens, hasSession, refreshSession, setLogoutHandler } from '../api/client.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On page load, restore the session using the saved refresh token
  useEffect(() => {
    setLogoutHandler(() => setUser(null));
    if (!hasSession()) {
      setLoading(false);
      return;
    }
    refreshSession()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function authenticate(path, body) {
    const data = await api(path, { method: 'POST', body });
    saveTokens(data);
    setUser(data.user);
  }

  const login = (body) => authenticate('/auth/login', body);
  const register = (body) => authenticate('/auth/register', body);

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // log out on this device even if the server cannot be reached
    }
    clearTokens();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
