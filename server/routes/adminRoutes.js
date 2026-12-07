const express = require('express');
const {
  getDashboardStats,
  getUsers,
  getUserById,
  updateUser,
  updateBookingStatus,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { ROLES } = require('../config/constants');
const {
  mongoIdParam,
  bookingStatusValidator,
  adminUserUpdateValidator,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/users/:id', mongoIdParam('id'), getUserById);
router.patch('/users/:id', mongoIdParam('id'), adminUserUpdateValidator, updateUser);
router.patch(
  '/bookings/:id/status',
  mongoIdParam('id'),
  bookingStatusValidator,
  updateBookingStatus
);

module.exports = router;
