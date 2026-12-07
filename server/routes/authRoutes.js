const express = require('express');
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimitMiddleware');
const {
  registerValidator,
  loginValidator,
  profileValidator,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', authLimiter, registerValidator, register);
router.post('/login', authLimiter, loginValidator, login);
router.get('/me', protect, getMe);
router.patch('/profile', protect, profileValidator, updateProfile);

module.exports = router;
