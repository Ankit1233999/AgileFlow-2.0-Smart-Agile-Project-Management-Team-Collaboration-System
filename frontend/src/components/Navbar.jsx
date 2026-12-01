import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Menu, Plus, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/helpers';

export default function Navbar({ onMenuClick, onNewTask }) {
  const { user } = useAuth();
  const { searchQuery, setSearchQuery, tasks } = useApp();
  const [showNotif, setShowNotif] = useState(false);

  const pendingTasks = tasks.filter((t) => t.status !== 'Completed').slice(0, 4);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="icon-btn mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search projects or tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="topbar-right">
        <button className="btn btn-primary" onClick={onNewTask}>
          <Plus size={16} />
          <span className="btn-label-hide-sm">Create New Task</span>
        </button>

        <div className="notif-wrapper">
          <button
            className="icon-btn notif-btn"
            onClick={() => setShowNotif((prev) => !prev)}
            aria-label="Notifications"
          >
            <Bell size={19} />
            {pendingTasks.length > 0 && <span className="notif-dot" />}
          </button>

          {showNotif && (
            <div className="notif-dropdown">
              <div className="notif-header">
                <span>Pending Tasks</span>
                <span className="badge badge-info">{pendingTasks.length}</span>
              </div>
              {pendingTasks.length === 0 ? (
                <p className="notif-empty">All tasks are completed!</p>
              ) : (
                <ul className="notif-list">
                  {pendingTasks.map((task) => (
                    <li key={task.id} className="notif-item">
                      <strong>{task.title}</strong>
                      <span>
                        {task.priority} priority • {task.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <Link to="/settings" className="profile-chip">
          <div className="avatar">{getInitials(user?.name)}</div>
          <div className="profile-chip-info">
            <span className="profile-chip-name">{user?.name}</span>
            <span className="profile-chip-role">{user?.role}</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
