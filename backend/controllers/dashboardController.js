const Project = require('../models/Project');
const Task = require('../models/Task');

// @desc    Get dashboard summary stats
// @route   GET /api/dashboard/stats
const getDashboardStats = async (req, res, next) => {
  try {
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
