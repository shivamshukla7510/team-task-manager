const Task = require('../models/Task');
const Project = require('../models/Project');
const { isProjectMember } = require('../utils/projectAccess');

const populateTask = [
  { path: 'assignedTo', select: 'name email role' },
  { path: 'project', select: 'title' },
  { path: 'createdBy', select: 'name email' },
];

const getAccessibleProjectIds = async (user) => {
  const filter =
    user.role === 'admin'
      ? {}
      : { $or: [{ createdBy: user._id }, { members: user._id }] };
  const projects = await Project.find(filter).select('_id');
  return projects.map((p) => p._id);
};

// @route   POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, assignedTo, project } = req.body;

    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (projectDoc.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can create tasks' });
    }

    const assigneeInProject =
      projectDoc.createdBy.toString() === assignedTo ||
      projectDoc.members.some((m) => m.toString() === assignedTo);

    if (!assigneeInProject) {
      return res.status(400).json({
        success: false,
        message: 'Assignee must be project creator or a team member',
      });
    }

    const task = await Task.create({
      title,
      description,
      status: status || 'Todo',
      priority: priority || 'Medium',
      dueDate,
      assignedTo,
      project,
      createdBy: req.user._id,
    });

    const populated = await Task.findById(task._id).populate(populateTask);
    res.status(201).json({ success: true, task: populated });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/tasks
const getTasks = async (req, res, next) => {
  try {
    const { project: projectId, status, assignedTo } = req.query;
    const projectIds = await getAccessibleProjectIds(req.user);

    const filter = { project: { $in: projectIds } };

    if (projectId) {
      if (!projectIds.some((id) => id.toString() === projectId)) {
        return res.status(403).json({ success: false, message: 'Access denied to this project' });
      }
      filter.project = projectId;
    }

    if (status) filter.status = status;
    if (assignedTo) filter.assignedTo = assignedTo;

    if (req.user.role === 'member') {
      filter.assignedTo = req.user._id;
    }

    const tasks = await Task.find(filter).populate(populateTask).sort({ dueDate: 1 });

    res.json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate(populateTask);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const project = await Project.findById(task.project);
    if (!isProjectMember(project, req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (
      req.user.role === 'member' &&
      task.assignedTo._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const project = await Project.findById(task.project);
    const isAdmin = req.user.role === 'admin';
    const isAssignee = task.assignedTo.toString() === req.user._id.toString();
    const isProjectOwner = project.createdBy.toString() === req.user._id.toString();

    if (!isProjectMember(project, req.user._id) && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (req.user.role === 'member') {
      if (!isAssignee) {
        return res.status(403).json({
          success: false,
          message: 'Members can only update their own tasks',
        });
      }
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ success: false, message: 'Members can only update status' });
      }
      task.status = status;
    } else {
      const { title, description, status, priority, dueDate, assignedTo } = req.body;
      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (status) task.status = status;
      if (priority) task.priority = priority;
      if (dueDate) task.dueDate = dueDate;
      if (assignedTo) {
        const assigneeInProject =
          project.createdBy.toString() === assignedTo ||
          project.members.some((m) => m.toString() === assignedTo);
        if (!assigneeInProject) {
          return res.status(400).json({
            success: false,
            message: 'Assignee must be project creator or a team member',
          });
        }
        task.assignedTo = assignedTo;
      }
    }

    await task.save();
    const populated = await Task.findById(task._id).populate(populateTask);
    res.json({ success: true, task: populated });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const project = await Project.findById(task.project);
    if (project.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can delete tasks' });
    }

    await task.deleteOne();
    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
