const Project = require('../models/Project');
const Task = require('../models/Task');
const { isVirtualMode, readDB } = require('../utils/virtualStore');

// @desc    Get dashboard summary stats
// @route   GET /api/dashboard/stats
const getDashboardStats = async (req, res, next) => {
  try {
    if (isVirtualMode()) {
      const db = readDB();
      const userProjects = db.projects.filter((p) => p.owner === req.user._id);
      const userTasks = db.tasks.filter((t) => t.createdBy === req.user._id);
      const totalProjects = userProjects.length;
      const totalTasks = userTasks.length;
      const completedTasks = userTasks.filter(
        (t) => t.status === 'Completed'
      ).length;
      const pendingTasks = totalTasks - completedTasks;
      const progressPercent =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return res.json({
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks,
        progressPercent,
        recentProjects: userProjects.slice(0, 4),
        recentTasks: userTasks.slice(0, 5),
      });
    }

    const [totalProjects, totalTasks, completedTasks, recentProjects, recentTasks] =
      await Promise.all([
        Project.countDocuments({ owner: req.user._id }),
        Task.countDocuments({ createdBy: req.user._id }),
        Task.countDocuments({ createdBy: req.user._id, status: 'Completed' }),
        Project.find({ owner: req.user._id }).sort({ createdAt: -1 }).limit(4),
        Task.find({ createdBy: req.user._id })
          .populate('project', 'title')
          .sort({ createdAt: -1 })
          .limit(5),
      ]);

    const pendingTasks = totalTasks - completedTasks;
    const progressPercent =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      totalProjects,
      totalTasks,
      completedTasks,
      pendingTasks,
      progressPercent,
      recentProjects,
      recentTasks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
