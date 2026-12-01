import { useState } from 'react';
import { Calendar, Edit2, FolderPlus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import ProjectModal from '../components/ProjectModal';
import { formatDate } from '../utils/helpers';

export default function Projects() {
  const { projects, tasks, searchQuery, deleteProject } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const filtered = projects.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditingProject(null);
    setModalOpen(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setModalOpen(true);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p className="page-subtitle">
            Create, track, and manage all your active projects
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <FolderPlus size={16} />
          <span>New Project</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <p>No projects found. Click &ldquo;New Project&rdquo; to create one.</p>
        </div>
      ) : (
        <div className="projects-grid">
          {filtered.map((project) => {
            const pTasks = tasks.filter((t) => t.projectId === project.id);
            const pDone = pTasks.filter((t) => t.status === 'Completed').length;
            const pct = pTasks.length
              ? Math.round((pDone / pTasks.length) * 100)
              : 0;

            return (
              <div key={project.id} className="card project-card">
                <div className="project-card-top">
                  <h3>{project.title}</h3>
                  <div className="card-actions">
                    <button
                      className="icon-btn"
                      onClick={() => openEdit(project)}
                      aria-label="Edit project"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      className="icon-btn icon-btn-danger"
                      onClick={() => deleteProject(project.id)}
                      aria-label="Delete project"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <p className="project-desc">
                  {project.description || 'No description provided.'}
                </p>

                <div className="project-dates">
                  <span>
                    <Calendar size={14} /> Start: {formatDate(project.startDate)}
                  </span>
                  <span>
                    <Calendar size={14} /> Due: {formatDate(project.deadline)}
                  </span>
                </div>

                <div className="project-progress">
                  <div className="project-progress-label">
                    <span>
                      Tasks ({pDone}/{pTasks.length})
                    </span>
                    <strong>{pct}%</strong>
                  </div>
                  <div className="progress-track">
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
      )}

      {modalOpen && (
        <ProjectModal
          project={editingProject}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
