import { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

// Phase 2 UI preview state — will be replaced by MongoDB REST APIs in Phase 8
const INITIAL_MEMBERS = [
  { id: 'm1', name: 'Aarav Sharma', role: 'Project Lead', email: 'aarav@agileflow.edu' },
  { id: 'm2', name: 'Priya Verma', role: 'Frontend Developer', email: 'priya@agileflow.edu' },
  { id: 'm3', name: 'Rohan Patel', role: 'Backend Developer', email: 'rohan@agileflow.edu' },
  { id: 'm4', name: 'Sneha Nair', role: 'UI/UX Designer', email: 'sneha@agileflow.edu' },
];

const INITIAL_PROJECTS = [
  {
    id: 'p1',
    title: 'AgileFlow Web Portal',
    description: 'Build the main SaaS dashboard, Kanban board, and REST API integration.',
    startDate: '2026-11-01',
    deadline: '2026-12-20',
  },
  {
    id: 'p2',
    title: 'Campus Event Scheduler',
    description: 'Student club event booking, calendar sync, and attendance tracking.',
    startDate: '2026-11-10',
    deadline: '2027-01-15',
  },
  {
    id: 'p3',
    title: 'Library Inventory System',
    description: 'QR-based book issue/return workflow and overdue alert service.',
    startDate: '2026-10-15',
    deadline: '2026-12-10',
  },
];

const INITIAL_TASKS = [
  {
    id: 't1',
    title: 'Design Sidebar & Top Navbar',
    description: 'Create responsive dark navy sidebar and search/profile top bar.',
    status: 'Completed',
    priority: 'High',
    dueDate: '2026-12-03',
    projectId: 'p1',
    assignedTo: 'Sneha Nair',
  },
  {
    id: 't2',
    title: 'Build Kanban Drag and Drop',
    description: 'Allow moving task cards smoothly between To Do, In Progress, and Completed.',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-12-06',
    projectId: 'p1',
    assignedTo: 'Priya Verma',
  },
  {
    id: 't3',
    title: 'Setup Express & MongoDB Models',
    description: 'Define User, Project, Task, and Team schemas using Mongoose.',
    status: 'To Do',
    priority: 'Medium',
    dueDate: '2026-12-09',
    projectId: 'p1',
    assignedTo: 'Rohan Patel',
  },
  {
    id: 't4',
    title: 'Create Event Registration Form',
    description: 'Add form validation for student club event signups.',
    status: 'In Progress',
    priority: 'Medium',
    dueDate: '2026-12-12',
    projectId: 'p2',
    assignedTo: 'Priya Verma',
  },
  {
    id: 't5',
    title: 'Generate Book QR Labels',
    description: 'Export printable QR code tags for new library arrivals.',
    status: 'Completed',
    priority: 'Low',
    dueDate: '2026-12-02',
    projectId: 'p3',
    assignedTo: 'Aarav Sharma',
  },
  {
    id: 't6',
    title: 'Write API Test Collection',
    description: 'Prepare Postman collection for auth, projects, tasks, and teams.',
    status: 'To Do',
    priority: 'Low',
    dueDate: '2026-12-14',
    projectId: 'p1',
    assignedTo: 'Rohan Patel',
  },
];

export function AppProvider({ children }) {
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [searchQuery, setSearchQuery] = useState('');

  // Project CRUD
  const addProject = (data) => {
    setProjects((prev) => [{ ...data, id: `p_${Date.now()}` }, ...prev]);
  };

  const updateProject = (id, data) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
  };

  const deleteProject = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setTasks((prev) => prev.filter((t) => t.projectId !== id));
  };

  // Task CRUD
  const addTask = (data) => {
    setTasks((prev) => [{ ...data, id: `t_${Date.now()}` }, ...prev]);
  };

  const updateTask = (id, data) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)));
  };

  const updateTaskStatus = (id, status) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Team Member CRUD
  const addMember = (data) => {
    setMembers((prev) => [...prev, { ...data, id: `m_${Date.now()}` }]);
  };

  return (
    <AppContext.Provider
      value={{
        projects,
        tasks,
        members,
        searchQuery,
        setSearchQuery,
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
