const express = require('express');
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const validate = require('../middleware/validate');
const { createProjectRules, addMemberRules } = require('../validators/projectValidators');

const router = express.Router();

router.use(protect);

router.post('/', requireRole('admin'), createProjectRules, validate, createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.put('/:id', requireRole('admin'), updateProject);
router.delete('/:id', requireRole('admin'), deleteProject);
router.post('/:id/members', requireRole('admin'), addMemberRules, validate, addMember);
router.delete('/:id/members/:userId', requireRole('admin'), removeMember);

module.exports = router;
