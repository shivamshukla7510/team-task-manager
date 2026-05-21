const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const { isProjectMember } = require('../utils/projectAccess');

const populateProject = { path: 'createdBy members', select: 'name email role' };

// @route   POST /api/projects
const createProject = async (req, res, next) => {
  try {
    const { title, description, memberIds } = req.body;

    const members = memberIds?.length
      ? await User.find({ _id: { $in: memberIds } })
      : [];

    const project = await Project.create({
      title,
      description,
      createdBy: req.user._id,
      members: members.map((m) => m._id),
    });

    const populated = await Project.findById(project._id).populate(populateProject);
    res.status(201).json({ success: true, project: populated });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/projects
const getProjects = async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'admin'
        ? {}
        : {
            $or: [{ createdBy: req.user._id }, { members: req.user._id }],
          };

    const projects = await Project.find(filter)
      .populate(populateProject)
      .sort({ updatedAt: -1 });

    res.json({ success: true, projects });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/projects/:id
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate(populateProject);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (!isProjectMember(project, req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/projects/:id
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only project admin can update' });
    }

    const { title, description } = req.body;
    if (title) project.title = title;
    if (description !== undefined) project.description = description;

    await project.save();
    const populated = await Project.findById(project._id).populate(populateProject);

    res.json({ success: true, project: populated });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/projects/:id
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only project admin can delete' });
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/projects/:id/members
const addMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only project admin can add members' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (project.members.some((m) => m.toString() === userId)) {
      return res.status(400).json({ success: false, message: 'User is already a member' });
    }

    project.members.push(userId);
    await project.save();

    const populated = await Project.findById(project._id).populate(populateProject);
    res.json({ success: true, project: populated });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/projects/:id/members/:userId
const removeMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only project admin can remove members' });
    }

    project.members = project.members.filter((m) => m.toString() !== req.params.userId);
    await project.save();

    const populated = await Project.findById(project._id).populate(populateProject);
    res.json({ success: true, project: populated });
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
  addMember,
  removeMember,
};
