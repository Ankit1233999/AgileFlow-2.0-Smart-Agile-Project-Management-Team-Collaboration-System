import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('agileflow_token');
    const saved = localStorage.getItem('agileflow_user');
    if (!token) {
      localStorage.removeItem('agileflow_user');
      return null;
    }
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem('agileflow_token'))
  );

  useEffect(() => {
    const token = localStorage.getItem('agileflow_token');
    if (!token) {
      localStorage.removeItem('agileflow_user');
      setUser(null);
      setLoading(false);
      return;
    }

    authAPI
      .getMe()
      .then((res) => {
        localStorage.setItem('agileflow_user', JSON.stringify(res.user));
        setUser(res.user);
      })
      .catch(() => {
        localStorage.removeItem('agileflow_token');
        localStorage.removeItem('agileflow_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async ({ email, password }) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem('agileflow_token', res.token);
    localStorage.setItem('agileflow_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const register = async ({ name, email, password, role }) => {
    const res = await authAPI.register({ name, email, password, role });
    localStorage.setItem('agileflow_token', res.token);
    localStorage.setItem('agileflow_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const updateProfile = async (updates) => {
    const res = await authAPI.updateProfile(updates);
    localStorage.setItem('agileflow_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const changePassword = async (payload) => {
    return authAPI.changePassword(payload);
  };

  const logout = () => {
    localStorage.removeItem('agileflow_token');
    localStorage.removeItem('agileflow_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
