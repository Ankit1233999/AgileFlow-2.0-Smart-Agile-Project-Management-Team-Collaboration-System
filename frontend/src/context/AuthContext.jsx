import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const DEFAULT_USER = {
  id: 'u1',
  name: 'Aarav Sharma',
  email: 'aarav@agileflow.edu',
  role: 'Project Lead',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('agileflow_user');
    return saved ? JSON.parse(saved) : DEFAULT_USER;
  });

  const login = ({ email }) => {
    const loggedInUser = {
      id: 'u1',
      name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      email,
      role: 'Team Member',
    };
    localStorage.setItem('agileflow_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const register = ({ name, email, role }) => {
    const newUser = {
      id: `u_${Date.now()}`,
      name,
      email,
      role: role || 'Developer',
    };
    localStorage.setItem('agileflow_user', JSON.stringify(newUser));
    setUser(newUser);
  };

  const updateProfile = (updates) => {
    const updated = { ...user, ...updates };
    localStorage.setItem('agileflow_user', JSON.stringify(updated));
    setUser(updated);
  };

  const logout = () => {
    localStorage.removeItem('agileflow_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
