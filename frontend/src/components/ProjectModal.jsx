import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProjectModal({ project = null, onClose }) {
  const { addProject, updateProject } = useApp();
  const isEditing = Boolean(project);

  const [form, setForm] = useState({
    title: project?.title || '',
    description: project?.description || '',
    startDate: project?.startDate || '',
    deadline: project?.deadline || '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError('Project title is required.');
      return;
    }
    if (!form.startDate || !form.deadline) {
      setError('Please select both start date and deadline.');
      return;
    }
    if (form.deadline < form.startDate) {
      setError('Deadline cannot be earlier than start date.');
      return;
    }

    try {
      if (isEditing) {
        await updateProject(project.id, form);
      } else {
        await addProject(form);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save project.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEditing ? 'Edit Project' : 'Create New Project'}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label>Project Title *</label>
            <input
              type="text"
              name="title"
              placeholder="e.g., E-Learning Platform"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              rows={3}
              placeholder="Brief summary of the project goals..."
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Date *</label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Deadline *</label>
              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
