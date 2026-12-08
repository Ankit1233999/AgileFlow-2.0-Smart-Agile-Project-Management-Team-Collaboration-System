const Project = require('../models/Project');
const Task = require('../models/Task');
const { isVirtualMode, genId, readDB, writeDB } = require('../utils/virtualStore');

// @desc    Create a new project
// @route   POST /api/projects
const createProject = async (req, res, next) => {
  try {
    const { title, description, startDate, deadline } = req.body;

    if (!title || !startDate || !deadline) {
      res.status(400);
      throw new Error('Title, start date, and deadline are required');
    }

    if (new Date(deadline) < new Date(startDate)) {
      res.status(400);
      throw new Error('Deadline cannot be earlier than start date');
    }

    if (isVirtualMode()) {
      const db = readDB();
      const project = {
        _id: genId(),
        title: title.trim(),
        description: (description || '').trim(),
        startDate,
        deadline,
        owner: req.user._id,
        createdAt: new Date().toISOString(),
      };
      db.projects.unshift(project);
      writeDB(db);
      return res.status(201).json(project);
    }

    const project = await Project.create({
      title,
      description: description || '',
      startDate,
      deadline,
      owner: req.user._id,
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all projects for logged-in user
// @route   GET /api/projects
const getProjects = async (req, res, next) => {
  try {
    if (isVirtualMode()) {
      const db = readDB();
      const projects = db.projects.filter((p) => p.owner === req.user._id);
      return res.json(projects);
    }

    const projects = await Project.find({ owner: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
const getProjectById = async (req, res, next) => {
  try {
    if (isVirtualMode()) {
      const db = readDB();
      const project = db.projects.find(
        (p) => p._id === req.params.id && p.owner === req.user._id
      );
      if (!project) {
        res.status(404);
        throw new Error('Project not found');
      }
      return res.json(project);
    }

    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
const updateProject = async (req, res, next) => {
  try {
    const { title, description, startDate, deadline } = req.body;

    if (isVirtualMode()) {
      const db = readDB();
      const project = db.projects.find(
        (p) => p._id === req.params.id && p.owner === req.user._id
      );
      if (!project) {
        res.status(404);
        throw new Error('Project not found');
      }
      if (title !== undefined) project.title = title;
      if (description !== undefined) project.description = description;
      if (startDate !== undefined) project.startDate = startDate;
      if (deadline !== undefined) project.deadline = deadline;

      if (new Date(project.deadline) < new Date(project.startDate)) {
        res.status(400);
        throw new Error('Deadline cannot be earlier than start date');
      }
      writeDB(db);
      return res.json(project);
    }

    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (startDate !== undefined) project.startDate = startDate;
    if (deadline !== undefined) project.deadline = deadline;

    if (new Date(project.deadline) < new Date(project.startDate)) {
      res.status(400);
      throw new Error('Deadline cannot be earlier than start date');
    }

    const updated = await project.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a project and its tasks
// @route   DELETE /api/projects/:id
const deleteProject = async (req, res, next) => {
  try {
    if (isVirtualMode()) {
      const db = readDB();
      const exists = db.projects.some(
        (p) => p._id === req.params.id && p.owner === req.user._id
      );
      if (!exists) {
        res.status(404);
        throw new Error('Project not found');
      }
      db.projects = db.projects.filter((p) => p._id !== req.params.id);
      db.tasks = db.tasks.filter(
        (t) => !(t.project === req.params.id && t.createdBy === req.user._id)
      );
      writeDB(db);
      return res.json({ message: 'Project deleted successfully' });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    await Task.deleteMany({ project: project._id, createdBy: req.user._id });
    await project.deleteOne();

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
