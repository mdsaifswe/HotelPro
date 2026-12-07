const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const ReservationLock = require('../models/ReservationLock');
const ApiError = require('../utils/ApiError');
const {
  ROLES,
  BOOKING_STATUSES,
  BLOCKING_STATUSES,
  REVENUE_STATUSES,
  ALLOWED_STATUS_TRANSITIONS,
} = require('../config/constants');
const { enumerateNightKeys, getTodayUTC } = require('../utils/dateUtils');
const { escapeRegex, pickAllowedFields } = require('../utils/sanitize');

// @desc    Get admin dashboard statistics from real database records
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalRooms,
    availableRooms,
    totalUsers,
    activeUsers,
    bookingStatsAgg,
    revenueAgg,
    checkedInRooms,
    recentBookings,
  ] = await Promise.all([
    Room.countDocuments(),
    Room.countDocuments({ isAvailable: true }),
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    Booking.aggregate([
      {
        $match: {
          status: { $in: REVENUE_STATUSES },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' },
        },
      },
    ]),
    Booking.distinct('room', { status: BOOKING_STATUSES.CHECKED_IN }),
    Booking.find()
      .populate('user', 'name email')
      .populate('room', 'title category price')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const statusCounts = {
    pending: 0,
    confirmed: 0,
    checked_in: 0,
    checked_out: 0,
    cancelled: 0,
    completed: 0,
  };
  for (const row of bookingStatsAgg) {
    if (Object.prototype.hasOwnProperty.call(statusCounts, row._id)) {
      statusCounts[row._id] = row.count;
    }
  }

  const totalBookings =
    statusCounts.pending +
    statusCounts.confirmed +
    statusCounts.checked_in +
    statusCounts.checked_out +
    statusCounts.cancelled +
    statusCounts.completed;

  const occupiedRooms = checkedInRooms.length;
  const occupancyRate =
    totalRooms > 0 ? Number(((occupiedRooms / totalRooms) * 100).toFixed(1)) : 0;

  const totalRevenue = revenueAgg.length > 0 ? Number(revenueAgg[0].totalRevenue.toFixed(2)) : 0;

  res.status(200).json({
    success: true,
    stats: {
      totalRooms,
      availableRooms,
      occupiedRooms,
      occupancyRate,
      totalUsers,
      activeUsers,
      totalBookings,
      confirmedBookings: statusCounts.confirmed,
      pendingBookings: statusCounts.pending,
      checkedInBookings: statusCounts.checked_in,
      checkedOutBookings: statusCounts.checked_out,
      cancelledBookings: statusCounts.cancelled,
      completedBookings: statusCounts.completed,
      totalRevenue,
      revenuePolicy:
        'Sum of totalPrice for all non-cancelled bookings (pending, confirmed, checked_in, checked_out, completed)',
    },
    recentBookings,
  });
});

// @desc    Get registered users with search and filters
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const { search, role, isActive, page = 1, limit = 20 } = req.query;
  const query = {};

  if (role && [ROLES.GUEST, ROLES.ADMIN].includes(role)) {
    query.role = role;
  }

  if (isActive === 'true') {
    query.isActive = true;
  } else if (isActive === 'false') {
    query.isActive = false;
  }

  if (search && String(search).trim()) {
    const safeRegex = new RegExp(escapeRegex(String(search).trim()), 'i');
    query.$or = [{ name: safeRegex }, { email: safeRegex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    users,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

// @desc    Get single user details with booking summary
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const bookings = await Booking.find({ user: user._id })
    .populate('room', 'title price category')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    user,
    bookings,
  });
});

// @desc    Update permitted user fields (never role) with admin account safeguards
// @route   PATCH /api/admin/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
  // Never allow role escalation through this endpoint
  if (req.body.role !== undefined) {
    throw new ApiError(403, 'Role changes are prohibited to prevent privilege escalation');
  }

  const targetUser = await User.findById(req.params.id).select('-password');
  if (!targetUser) {
    throw new ApiError(404, 'User not found');
  }

  const updates = pickAllowedFields(req.body, ['name', 'phone', 'address', 'isActive']);

  // Safeguard against deactivating self or critical administrator accounts
  if (updates.isActive === false) {
    if (targetUser._id.toString() === req.user._id.toString()) {
      throw new ApiError(400, 'Administrators cannot deactivate their own account');
    }
    if (targetUser.role === ROLES.ADMIN) {
      throw new ApiError(403, 'Cannot deactivate administrator accounts for system safety');
    }
  }

  Object.assign(targetUser, updates);
  await targetUser.save();

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    user: targetUser.toJSON(),
  });
});

// @desc    Update booking status safely inside a transaction
// @route   PATCH /api/admin/bookings/:id/status
// @access  Private/Admin
const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status: newStatus } = req.body;
  const session = await mongoose.startSession();
  let updatedBookingId = null;
  let unchanged = false;

  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);
      if (!booking) {
        throw new ApiError(404, 'Booking not found');
      }

      if (booking.status === newStatus) {
        unchanged = true;
        updatedBookingId = booking._id;
        return;
      }

      const allowedNext = ALLOWED_STATUS_TRANSITIONS[booking.status] || [];
      if (!allowedNext.includes(newStatus)) {
        throw new ApiError(
          400,
          `Invalid status transition from '${booking.status}' to '${newStatus}'`
        );
      }

      // If moving from non-blocking (cancelled) to blocking (pending/confirmed), re-verify & re-lock
      if (
        !BLOCKING_STATUSES.includes(booking.status) &&
        BLOCKING_STATUSES.includes(newStatus)
      ) {
        const room = await Room.findById(booking.room).session(session);
        if (!room || !room.isAvailable) {
          throw new ApiError(400, 'Cannot reactivate reservation because room is unavailable');
        }

        if (booking.checkIn < getTodayUTC()) {
          throw new ApiError(400, 'Cannot reactivate a reservation whose check-in date is in the past');
        }

        const overlapping = await Booking.findOne({
          _id: { $ne: booking._id },
          room: booking.room,
          status: { $in: BLOCKING_STATUSES },
          checkIn: { $lt: booking.checkOut },
          checkOut: { $gt: booking.checkIn },
        }).session(session);

        if (overlapping) {
          throw new ApiError(
            409,
            'Cannot reactivate booking: dates overlap with an existing active reservation'
          );
        }

        const nightKeys = enumerateNightKeys(booking.checkIn, booking.checkOut);
        const lockDocs = nightKeys.map((dateKey) => ({
          room: booking.room,
          date: dateKey,
          booking: booking._id,
          lockKey: `${booking.room.toString()}_${dateKey}`,
        }));
        await ReservationLock.insertMany(lockDocs, { session });

        booking.cancelledAt = null;
        booking.cancelledBy = null;
      }

      // Record lifecycle timestamps
      if (newStatus === BOOKING_STATUSES.CONFIRMED) {
        booking.confirmedAt = new Date();
      } else if (newStatus === BOOKING_STATUSES.CHECKED_IN) {
        booking.checkedInAt = new Date();
      } else if (newStatus === BOOKING_STATUSES.CHECKED_OUT) {
        booking.checkedOutAt = new Date();
      } else if (newStatus === BOOKING_STATUSES.COMPLETED) {
        booking.completedAt = new Date();
      }

      // If moving to cancelled, checked_out, or completed, release reservation locks
      if (
        newStatus === BOOKING_STATUSES.CANCELLED ||
        newStatus === BOOKING_STATUSES.CHECKED_OUT ||
        newStatus === BOOKING_STATUSES.COMPLETED
      ) {
        await ReservationLock.deleteMany({ booking: booking._id }, { session });
        if (newStatus === BOOKING_STATUSES.CANCELLED) {
          booking.cancelledAt = new Date();
          booking.cancelledBy = req.user._id;
        }
      }

      booking.status = newStatus;
      await booking.save({ session });
      updatedBookingId = booking._id;
    });
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err.code === 11000) {
      throw new ApiError(409, 'Cannot change status: room dates conflict with another reservation');
    }
    throw err;
  } finally {
    await session.endSession();
  }

  const populated = await Booking.findById(updatedBookingId)
    .populate('room', 'title category price maxGuests images')
    .populate('user', 'name email phone');

  res.status(200).json({
    success: true,
    message: unchanged
      ? `Booking is already ${newStatus}`
      : `Booking status updated to ${newStatus}`,
    booking: populated,
  });
});

module.exports = {
  getDashboardStats,
  getUsers,
  getUserById,
  updateUser,
  updateBookingStatus,
};
