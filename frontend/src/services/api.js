const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('agileflow_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      `Cannot reach backend server (${API_BASE}). Please make sure the backend is running.`
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !endpoint.startsWith('/auth/login') && !endpoint.startsWith('/auth/register')) {
      localStorage.removeItem('agileflow_token');
      localStorage.removeItem('agileflow_user');
    }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export const authAPI = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  changePassword: (payload) =>
    request('/auth/password', { method: 'PUT', body: JSON.stringify(payload) }),
};

export const projectAPI = {
  getAll: () => request('/projects'),
  create: (payload) =>
    request('/projects', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
};

export const taskAPI = {
  getAll: () => request('/tasks'),
  create: (payload) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateStatus: (id, status) =>
    request(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};

export const teamAPI = {
  getAll: () => request('/teams'),
  addMember: (payload) =>
    request('/teams', { method: 'POST', body: JSON.stringify(payload) }),
};

export const dashboardAPI = {
  getStats: () => request('/dashboard/stats'),
};
