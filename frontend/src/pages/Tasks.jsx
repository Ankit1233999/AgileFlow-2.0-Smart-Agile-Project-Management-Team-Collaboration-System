import { useState } from 'react';
import { Calendar, Edit2, Plus, Trash2, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import TaskModal from '../components/TaskModal';
import {
  formatDate,
  getPriorityClass,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../utils/helpers';

export default function Tasks() {
  const {
    tasks,
    projects,
    searchQuery,
    updateTaskStatus,
    deleteTask,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p.title]));

  const filtered = tasks.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.assignedTo.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    const matchesPriority =
      priorityFilter === 'All' || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const openCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Tasks</h1>
          <p className="page-subtitle">
            Manage task priorities, assignees, deadlines, and status
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>

      <div className="filter-bar card">
        <div className="filter-group">
          <label>Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Priority</label>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="All">All Priorities</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <p>No tasks match your current filters.</p>
        </div>
      ) : (
        <div className="card table-card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <div className="table-task-title">{task.title}</div>
                      {task.description && (
                        <div className="table-task-desc">{task.description}</div>
                      )}
                    </td>
                    <td>{projectMap[task.projectId] || 'General'}</td>
                    <td>
                      <span className="inline-meta">
                        <User size={14} /> {task.assignedTo}
                      </span>
                    </td>
                    <td>
                      <span className={getPriorityClass(task.priority)}>
                        {task.priority}
                      </span>
                    </td>
                    <td>
                      <span className="inline-meta">
                        <Calendar size={14} /> {formatDate(task.dueDate)}
                      </span>
                    </td>
                    <td>
                      <select
                        className="status-select"
                        value={task.status}
                        onChange={(e) =>
                          updateTaskStatus(task.id, e.target.value)
                        }
                      >
                        {TASK_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="card-actions">
                        <button
                          className="icon-btn"
                          onClick={() => openEdit(task)}
                          aria-label="Edit task"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="icon-btn icon-btn-danger"
                          onClick={() => deleteTask(task.id)}
                          aria-label="Delete task"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <TaskModal task={editingTask} onClose={() => setModalOpen(false)} />
      )}
    </div>
  );
}
