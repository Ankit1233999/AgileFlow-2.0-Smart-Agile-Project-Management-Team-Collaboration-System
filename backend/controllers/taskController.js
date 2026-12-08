const Task = require('../models/Task');
const { isVirtualMode, genId, readDB, writeDB } = require('../utils/virtualStore');

const VALID_STATUSES = ['To Do', 'In Progress', 'Completed'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High'];

const attachVirtualProject = (task, projects) => {
  const proj = projects.find((p) => p._id === task.project);
  return {
    ...task,
    project: proj ? { _id: proj._id, title: proj.title } : null,
  };
};

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      dueDate,
      project,
      assignedTo,
      assignedToName,
    } = req.body;

    if (!title || !dueDate) {
      res.status(400);
      throw new Error('Task title and due date are required');
    }

    if (status && !VALID_STATUSES.includes(status)) {
      res.status(400);
      throw new Error('Invalid task status');
    }

    if (priority && !VALID_PRIORITIES.includes(priority)) {
      res.status(400);
      throw new Error('Invalid task priority');
    }

    if (isVirtualMode()) {
      const db = readDB();
      const task = {
        _id: genId(),
        title: title.trim(),
        description: (description || '').trim(),
        status: status || 'To Do',
        priority: priority || 'Medium',
        dueDate,
        project: project || null,
        assignedTo: assignedTo || null,
        assignedToName: assignedToName || 'Unassigned',
        createdBy: req.user._id,
        createdAt: new Date().toISOString(),
      };
      db.tasks.unshift(task);
      writeDB(db);
      return res.status(201).json(attachVirtualProject(task, db.projects));
    }

    const task = await Task.create({
      title,
      description: description || '',
      status: status || 'To Do',
      priority: priority || 'Medium',
      dueDate,
      project: project || null,
      assignedTo: assignedTo || null,
      assignedToName: assignedToName || 'Unassigned',
      createdBy: req.user._id,
    });

    const populated = await task.populate('project', 'title');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tasks for logged-in user
// @route   GET /api/tasks
const getTasks = async (req, res, next) => {
  try {
    if (isVirtualMode()) {
      const db = readDB();
      const tasks = db.tasks
        .filter((t) => t.createdBy === req.user._id)
        .map((t) => attachVirtualProject(t, db.projects));
      return res.json(tasks);
    }

    const tasks = await Task.find({ createdBy: req.user._id })
      .populate('project', 'title')
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      dueDate,
      project,
      assignedTo,
      assignedToName,
    } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      res.status(400);
      throw new Error('Invalid task status');
    }

    if (priority && !VALID_PRIORITIES.includes(priority)) {
      res.status(400);
      throw new Error('Invalid task priority');
    }

    if (isVirtualMode()) {
      const db = readDB();
      const task = db.tasks.find(
        (t) => t._id === req.params.id && t.createdBy === req.user._id
      );
      if (!task) {
        res.status(404);
        throw new Error('Task not found');
      }
      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (status !== undefined) task.status = status;
      if (priority !== undefined) task.priority = priority;
      if (dueDate !== undefined) task.dueDate = dueDate;
      if (project !== undefined) task.project = project || null;
      if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
      if (assignedToName !== undefined) {
        task.assignedToName = assignedToName || 'Unassigned';
      }
      writeDB(db);
      return res.json(attachVirtualProject(task, db.projects));
    }

    const task = await Task.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    });

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (project !== undefined) task.project = project || null;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
    if (assignedToName !== undefined) {
      task.assignedToName = assignedToName || 'Unassigned';
    }

    const updated = await task.save();
    await updated.populate('project', 'title');
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status (Kanban drag-and-drop)
// @route   PATCH /api/tasks/:id/status
const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      res.status(400);
      throw new Error('Invalid task status');
    }

    if (isVirtualMode()) {
      const db = readDB();
      const task = db.tasks.find(
        (t) => t._id === req.params.id && t.createdBy === req.user._id
      );
      if (!task) {
        res.status(404);
        throw new Error('Task not found');
      }
      task.status = status;
      writeDB(db);
      return res.json(attachVirtualProject(task, db.projects));
    }

    const task = await Task.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    });

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    task.status = status;
    const updated = await task.save();
    await updated.populate('project', 'title');
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    if (isVirtualMode()) {
      const db = readDB();
      const exists = db.tasks.some(
        (t) => t._id === req.params.id && t.createdBy === req.user._id
      );
      if (!exists) {
        res.status(404);
        throw new Error('Task not found');
      }
      db.tasks = db.tasks.filter((t) => t._id !== req.params.id);
      writeDB(db);
      return res.json({ message: 'Task deleted successfully' });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    });

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
