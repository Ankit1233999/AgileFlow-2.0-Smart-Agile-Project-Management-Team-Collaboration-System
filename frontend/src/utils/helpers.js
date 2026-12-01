export const TASK_STATUSES = ['To Do', 'In Progress', 'Completed'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];

export function formatDate(dateStr) {
  if (!dateStr) return 'No date';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';
}

export function getStatusClass(status) {
  if (status === 'Completed') return 'badge badge-success';
  if (status === 'In Progress') return 'badge badge-info';
  return 'badge badge-neutral';
}

export function getPriorityClass(priority) {
  if (priority === 'High') return 'badge badge-danger';
  if (priority === 'Medium') return 'badge badge-warning';
  return 'badge badge-low';
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}
