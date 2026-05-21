const { body } = require('express-validator');

const createProjectRules = [
  body('title').trim().notEmpty().withMessage('Project title is required'),
  body('description').optional().trim(),
  body('memberIds').optional().isArray().withMessage('memberIds must be an array'),
];

const addMemberRules = [body('userId').notEmpty().withMessage('userId is required')];

module.exports = { createProjectRules, addMemberRules };
