const express = require('express');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const validate = require('../middleware/validate');
const { createTaskRules, updateTaskRules } = require('../validators/taskValidators');

const router = express.Router();

router.use(protect);

router.post('/', requireRole('admin'), createTaskRules, validate, createTask);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.put('/:id', updateTaskRules, validate, updateTask);
router.delete('/:id', requireRole('admin'), deleteTask);

module.exports = router;
