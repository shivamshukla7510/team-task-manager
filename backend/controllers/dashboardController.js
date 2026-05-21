const Task = require('../models/Task');
const Project = require('../models/Project');

// @route   GET /api/dashboard/stats
const getDashboardStats = async (req, res, next) => {
  try {
    const projectFilter =
      req.user.role === 'admin'
        ? {}
        : { $or: [{ createdBy: req.user._id }, { members: req.user._id }] };

    const projects = await Project.find(projectFilter).select('_id');
    const projectIds = projects.map((p) => p._id);

    const taskFilter = { project: { $in: projectIds } };

    if (req.user.role === 'member') {
      taskFilter.assignedTo = req.user._id;
    }

    const now = new Date();

    const [total, completed, pending, overdue, projectsCount] = await Promise.all([
      Task.countDocuments(taskFilter),
      Task.countDocuments({ ...taskFilter, status: 'Completed' }),
      Task.countDocuments({ ...taskFilter, status: { $in: ['Todo', 'In Progress'] } }),
      Task.countDocuments({
        ...taskFilter,
        status: { $ne: 'Completed' },
        dueDate: { $lt: now },
      }),
      Project.countDocuments(projectFilter),
    ]);

    const recentTasks = await Task.find(taskFilter)
      .populate('assignedTo', 'name email')
      .populate('project', 'title')
      .sort({ updatedAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: {
        totalTasks: total,
        completedTasks: completed,
        pendingTasks: pending,
        overdueTasks: overdue,
        totalProjects: projectsCount,
      },
      recentTasks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
