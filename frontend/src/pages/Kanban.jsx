import { useState } from 'react';
import { Calendar, GripVertical, Plus, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import TaskModal from '../components/TaskModal';
import {
  formatDate,
  getInitials,
  getPriorityClass,
  TASK_STATUSES,
} from '../utils/helpers';

export default function Kanban() {
  const { tasks, searchQuery, updateTaskStatus } = useApp();
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filteredTasks = tasks.filter((t) => {
    const q = searchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.assignedTo.toLowerCase().includes(q)
    );
  });

  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e, status) => {
    e.preventDefault();
    setDragOverColumn(status);
  };

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      updateTaskStatus(taskId, newStatus);
    }
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Kanban Board</h1>
          <p className="page-subtitle">
            Drag and drop task cards between columns to update status
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} />
          <span>Add Task</span>
        </button>
      </div>

      <div className="kanban-board">
        {TASK_STATUSES.map((columnStatus) => {
          const columnTasks = filteredTasks.filter(
            (t) => t.status === columnStatus
          );

          return (
            <div
              key={columnStatus}
              className={`kanban-column ${
                dragOverColumn === columnStatus ? 'kanban-column-over' : ''
              }`}
              onDragOver={(e) => handleDragOver(e, columnStatus)}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={(e) => handleDrop(e, columnStatus)}
            >
              <div className="kanban-column-header">
                <h3>{columnStatus}</h3>
                <span className="kanban-count">{columnTasks.length}</span>
              </div>

              <div className="kanban-cards">
                {columnTasks.map((task) => (
                  <div
                    key={task.id}
                    className="kanban-card"
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    onDragEnd={() => {
                      setDraggedTaskId(null);
                      setDragOverColumn(null);
                    }}
                  >
                    <div className="kanban-card-top">
                      <span className={getPriorityClass(task.priority)}>
                        {task.priority}
                      </span>
                      <GripVertical size={16} className="drag-handle" />
                    </div>

                    <h4 className="kanban-card-title">{task.title}</h4>
                    {task.description && (
                      <p className="kanban-card-desc">{task.description}</p>
                    )}

                    <div className="kanban-card-footer">
                      <span className="kanban-assignee">
                        <span className="avatar avatar-sm">
                          {getInitials(task.assignedTo)}
                        </span>
                        <User size={12} /> {task.assignedTo}
                      </span>
                      <span className="kanban-due">
                        <Calendar size={12} /> {formatDate(task.dueDate)}
                      </span>
                    </div>
                  </div>
                ))}

                {columnTasks.length === 0 && (
                  <div className="kanban-empty">Drop tasks here</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && <TaskModal onClose={() => setModalOpen(false)} />}
    </div>
  );
}
