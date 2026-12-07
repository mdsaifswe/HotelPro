const express = require('express');
const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { ROLES } = require('../config/constants');
const { mongoIdParam, bookingValidator } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

// Register /my-bookings before /:id
router.get('/my-bookings', getMyBookings);
router.post('/', bookingValidator, createBooking);
router.get('/', authorize(ROLES.ADMIN), getAllBookings);
router.get('/:id', mongoIdParam('id'), getBookingById);
router.patch('/:id/cancel', mongoIdParam('id'), cancelBooking);

module.exports = router;
