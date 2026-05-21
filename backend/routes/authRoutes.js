const express = require('express');
const { signup, login, getMe, getUsers } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const validate = require('../middleware/validate');
const { signupRules, loginRules } = require('../validators/authValidators');

const router = express.Router();

router.post('/signup', signupRules, validate, signup);
router.post('/login', loginRules, validate, login);
router.get('/me', protect, getMe);
router.get('/users', protect, requireRole('admin'), getUsers);

module.exports = router;
