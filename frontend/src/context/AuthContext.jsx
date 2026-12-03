import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('agileflow_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = ({ email }) => {
    const savedUsers = JSON.parse(localStorage.getItem('agileflow_users') || '[]');
    const existing = savedUsers.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    const loggedInUser = existing || {
      id: `u_${Date.now()}`,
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
    const savedUsers = JSON.parse(localStorage.getItem('agileflow_users') || '[]');
    const updatedUsers = [
      ...savedUsers.filter((u) => u.email.toLowerCase() !== email.toLowerCase()),
      newUser,
    ];
    localStorage.setItem('agileflow_users', JSON.stringify(updatedUsers));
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
