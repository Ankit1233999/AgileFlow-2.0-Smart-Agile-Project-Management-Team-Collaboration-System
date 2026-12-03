import { useState } from 'react';
import { Mail, UserPlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getInitials, getStatusClass, isValidEmail } from '../utils/helpers';

export default function Team() {
  const { members, tasks, addMember } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', role: 'Developer', email: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Member name is required.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    try {
      await addMember(form);
      setForm({ name: '', role: 'Developer', email: '' });
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to add member.');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Team Members</h1>
          <p className="page-subtitle">
            View your project team, roles, and assigned tasks
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <UserPlus size={16} />
          <span>Add Member</span>
        </button>
      </div>

      {members.length === 0 ? (
        <div className="card empty-state">
          <p>No team members yet. Click &ldquo;Add Member&rdquo; to build your team.</p>
        </div>
      ) : (
      <div className="team-grid">
        {members.map((member) => {
          const memberTasks = tasks.filter((t) => t.assignedTo === member.name);

          return (
            <div key={member.id} className="card team-card">
              <div className="team-card-header">
                <div className="avatar avatar-lg">{getInitials(member.name)}</div>
                <div>
                  <h3>{member.name}</h3>
                  <span className="badge badge-info">{member.role}</span>
                </div>
              </div>

              <div className="team-email">
                <Mail size={14} />
                <span>{member.email}</span>
              </div>

              <div className="team-tasks-section">
                <div className="team-tasks-header">
                  <span>Assigned Tasks</span>
                  <strong>{memberTasks.length}</strong>
                </div>

                {memberTasks.length === 0 ? (
                  <p className="muted-text">No tasks assigned yet.</p>
                ) : (
                  <ul className="team-task-list">
                    {memberTasks.map((task) => (
                      <li key={task.id} className="team-task-item">
                        <span>{task.title}</span>
                        <span className={getStatusClass(task.status)}>
                          {task.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Team Member</h2>
              <button
                className="icon-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              {error && <div className="form-error">{error}</div>}

              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g., Ananya Gupta"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  placeholder="ananya@agileflow.edu"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                />
              </div>

              <div className="form-group">
                <label>Role</label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, role: e.target.value }))
                  }
                >
                  <option value="Project Lead">Project Lead</option>
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Backend Developer">Backend Developer</option>
                  <option value="UI/UX Designer">UI/UX Designer</option>
                  <option value="QA Tester">QA Tester</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
