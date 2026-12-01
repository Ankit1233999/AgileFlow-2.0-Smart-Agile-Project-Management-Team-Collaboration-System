import { CheckCircle2, Clock, FolderKanban, ListTodo } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Reports() {
  const { projects, tasks } = useApp();

  const totalProjects = projects.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const todoTasks = tasks.filter((t) => t.status === 'To Do').length;
  const pendingTasks = totalTasks - completedTasks;
  const overallPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const highCount = tasks.filter((t) => t.priority === 'High').length;
  const mediumCount = tasks.filter((t) => t.priority === 'Medium').length;
  const lowCount = tasks.filter((t) => t.priority === 'Low').length;

  const pctOf = (count) =>
    totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Reports &amp; Analytics</h1>
          <p className="page-subtitle">
            Visual summary of project completion and task distribution
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-blue">
            <FolderKanban size={22} />
          </div>
          <div>
            <span className="stat-label">Total Projects</span>
            <h2 className="stat-value">{totalProjects}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-purple">
            <ListTodo size={22} />
          </div>
          <div>
            <span className="stat-label">Total Tasks</span>
            <h2 className="stat-value">{totalTasks}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span className="stat-label">Completed Tasks</span>
            <h2 className="stat-value">{completedTasks}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-amber">
            <Clock size={22} />
          </div>
          <div>
            <span className="stat-label">Pending Tasks</span>
            <h2 className="stat-value">{pendingTasks}</h2>
          </div>
        </div>
      </div>

      <div className="reports-grid">
        <div className="card">
          <div className="card-header">
            <h3>Task Status Distribution</h3>
            <span className="progress-percent">{overallPercent}% Done</span>
          </div>
          <div className="chart-bars">
            {[
              { label: 'To Do', count: todoTasks, color: '#64748b' },
              { label: 'In Progress', count: inProgressTasks, color: '#3b82f6' },
              { label: 'Completed', count: completedTasks, color: '#10b981' },
            ].map((item) => (
              <div key={item.label} className="chart-row">
                <div className="chart-row-label">
                  <span>{item.label}</span>
                  <strong>
                    {item.count} ({pctOf(item.count)}%)
                  </strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${pctOf(item.count)}%`,
                      background: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Tasks by Priority</h3>
          </div>
          <div className="chart-bars">
            {[
              { label: 'High Priority', count: highCount, color: '#ef4444' },
              { label: 'Medium Priority', count: mediumCount, color: '#f59e0b' },
              { label: 'Low Priority', count: lowCount, color: '#6366f1' },
            ].map((item) => (
              <div key={item.label} className="chart-row">
                <div className="chart-row-label">
                  <span>{item.label}</span>
                  <strong>
                    {item.count} ({pctOf(item.count)}%)
                  </strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${pctOf(item.count)}%`,
                      background: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Project Progress Breakdown</h3>
        </div>
        <div className="chart-bars">
          {projects.map((project) => {
            const pTasks = tasks.filter((t) => t.projectId === project.id);
            const pDone = pTasks.filter((t) => t.status === 'Completed').length;
            const pct = pTasks.length
              ? Math.round((pDone / pTasks.length) * 100)
              : 0;

            return (
              <div key={project.id} className="chart-row">
                <div className="chart-row-label">
                  <span>{project.title}</span>
                  <strong>
                    {pDone}/{pTasks.length} tasks ({pct}%)
                  </strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
