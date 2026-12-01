import { Link } from 'react-router-dom';
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  Clock,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDate, getPriorityClass, getStatusClass } from '../utils/helpers';

export default function Dashboard() {
  const { projects, tasks } = useApp();

  const totalProjects = projects.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const pendingTasks = totalTasks - completedTasks;
  const progressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const stats = [
    {
      label: 'Total Projects',
      value: totalProjects,
      icon: FolderKanban,
      tone: 'stat-blue',
    },
    {
      label: 'Total Tasks',
      value: totalTasks,
      icon: ListTodo,
      tone: 'stat-purple',
    },
    {
      label: 'Completed Tasks',
      value: completedTasks,
      icon: CheckCircle2,
      tone: 'stat-green',
    },
    {
      label: 'Pending Tasks',
      value: pendingTasks,
      icon: Clock,
      tone: 'stat-amber',
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">
            Overview of your projects, tasks, and team progress
          </p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="stat-card">
            <div className={`stat-icon ${tone}`}>
              <Icon size={22} />
            </div>
            <div>
              <span className="stat-label">{label}</span>
              <h2 className="stat-value">{value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="card progress-overview-card">
        <div className="card-header">
          <div>
            <h3>Overall Project Progress</h3>
            <p className="muted-text">
              {completedTasks} of {totalTasks} tasks completed across all projects
            </p>
          </div>
          <span className="progress-percent">{progressPercent}%</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h3>Recent Projects</h3>
            <Link to="/projects" className="text-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="list-stack">
            {projects.slice(0, 4).map((project) => {
              const pTasks = tasks.filter((t) => t.projectId === project.id);
              const pDone = pTasks.filter((t) => t.status === 'Completed').length;
              const pct = pTasks.length
                ? Math.round((pDone / pTasks.length) * 100)
                : 0;

              return (
                <div key={project.id} className="list-item">
                  <div className="list-item-main">
                    <strong>{project.title}</strong>
                    <span className="muted-text">
                      <Calendar size={13} /> Due {formatDate(project.deadline)}
                    </span>
                  </div>
                  <div className="list-item-meta">
                    <span className="muted-text">{pct}%</span>
                    <div className="mini-progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Recent Tasks</h3>
            <Link to="/tasks" className="text-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="list-stack">
            {tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="list-item">
                <div className="list-item-main">
                  <strong>{task.title}</strong>
                  <span className="muted-text">
                    Assigned to {task.assignedTo} • {formatDate(task.dueDate)}
                  </span>
                </div>
                <div className="badge-group">
                  <span className={getPriorityClass(task.priority)}>
                    {task.priority}
                  </span>
                  <span className={getStatusClass(task.status)}>
                    {task.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
