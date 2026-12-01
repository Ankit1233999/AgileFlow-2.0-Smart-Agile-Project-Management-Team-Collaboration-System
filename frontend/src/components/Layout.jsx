import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import TaskModal from './TaskModal';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-wrapper">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          onNewTask={() => setTaskModalOpen(true)}
        />
        <main className="main-content">
          <Outlet />
        </main>
      </div>

      {taskModalOpen && (
        <TaskModal onClose={() => setTaskModalOpen(false)} />
      )}
    </div>
  );
}
