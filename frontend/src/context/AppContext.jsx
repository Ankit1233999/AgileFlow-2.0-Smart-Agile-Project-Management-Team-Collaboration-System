import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { projectAPI, taskAPI, teamAPI } from '../services/api';
import { useAuth } from './AuthContext';

const AppContext = createContext(null);

const normalizeProject = (p) => ({
  ...p,
  id: p._id || p.id,
  startDate: p.startDate ? String(p.startDate).slice(0, 10) : '',
  deadline: p.deadline ? String(p.deadline).slice(0, 10) : '',
});

const normalizeTask = (t) => ({
  ...t,
  id: t._id || t.id,
  projectId: t.project?._id || t.project || '',
  projectTitle: t.project?.title || '',
  assignedTo: t.assignedTo?.name || t.assignedToName || 'Unassigned',
  dueDate: t.dueDate ? String(t.dueDate).slice(0, 10) : '',
});

const flattenMembers = (teams) =>
  teams.flatMap((team) =>
    (team.members || []).map((m) => ({
      ...m,
      id: m._id || m.id,
    }))
  );

export function AppProvider({ children }) {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dataLoading, setDataLoading] = useState(false);

  const fetchAllData = useCallback(async () => {
    if (!user) {
      setProjects([]);
      setTasks([]);
      setMembers([]);
      return;
    }

    setDataLoading(true);
    try {
      const [projRes, taskRes, teamRes] = await Promise.all([
        projectAPI.getAll(),
        taskAPI.getAll(),
        teamAPI.getAll(),
      ]);
      setProjects(projRes.map(normalizeProject));
      setTasks(taskRes.map(normalizeTask));
      setMembers(flattenMembers(teamRes));
    } catch (err) {
      console.error('Failed to load workspace data:', err.message);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Project CRUD
  const addProject = async (data) => {
    const created = await projectAPI.create(data);
    setProjects((prev) => [normalizeProject(created), ...prev]);
  };

  const updateProject = async (id, data) => {
    const updated = await projectAPI.update(id, data);
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? normalizeProject(updated) : p))
    );
  };

  const deleteProject = async (id) => {
    await projectAPI.remove(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setTasks((prev) => prev.filter((t) => t.projectId !== id));
  };

  // Task CRUD
  const buildTaskPayload = (data) => {
    const matchedMember = members.find((m) => m.name === data.assignedTo);
    return {
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      dueDate: data.dueDate,
      project: data.projectId || null,
      assignedTo: matchedMember?.user || null,
      assignedToName: data.assignedTo || 'Unassigned',
    };
  };

  const addTask = async (data) => {
    const created = await taskAPI.create(buildTaskPayload(data));
    setTasks((prev) => [normalizeTask(created), ...prev]);
  };

  const updateTask = async (id, data) => {
    const updated = await taskAPI.update(id, buildTaskPayload(data));
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? normalizeTask(updated) : t))
    );
  };

  const updateTaskStatus = async (id, status) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    try {
      const updated = await taskAPI.updateStatus(id, status);
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? normalizeTask(updated) : t))
      );
    } catch (err) {
      fetchAllData();
      throw err;
    }
  };

  const deleteTask = async (id) => {
    await taskAPI.remove(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Team Member CRUD
  const addMember = async (data) => {
    const updatedTeam = await teamAPI.addMember(data);
    setMembers(flattenMembers([updatedTeam]));
  };

  return (
    <AppContext.Provider
      value={{
        projects,
        tasks,
        members,
        searchQuery,
        setSearchQuery,
        dataLoading,
        fetchAllData,
        addProject,
        updateProject,
        deleteProject,
        addTask,
        updateTask,
        updateTaskStatus,
        deleteTask,
        addMember,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
