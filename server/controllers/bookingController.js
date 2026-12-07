const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const ReservationLock = require('../models/ReservationLock');
const ApiError = require('../utils/ApiError');
const { BLOCKING_STATUSES, BOOKING_STATUSES, ROLES } = require('../config/constants');
const { validateBookingDates } = require('../utils/dateUtils');
const { escapeRegex } = require('../utils/sanitize');

const isConcurrencyConflictError = (err) => {
  if (!err) return false;
  if (err.code === 11000 || err.code === 112) return true;
  if (Array.isArray(err.errorLabels) && err.errorLabels.includes('TransientTransactionError')) {
    return true;
  }
  return Boolean(err.message && err.message.includes('WriteConflict'));
};

// @desc    Create a new booking with MongoDB ACID transaction & atomic night locks
// @route   POST /api/bookings
// @access  Private
const createBooking = asyncHandler(async (req, res) => {
  const { roomId, checkIn: checkInStr, checkOut: checkOutStr, numberOfGuests, specialRequests } =
    req.body;

  const { checkIn, checkOut, numberOfNights, nightKeys } = validateBookingDates(
    checkInStr,
    checkOutStr
  );

  const guestsCount = Number(numberOfGuests);
  if (!Number.isInteger(guestsCount) || guestsCount < 1) {
    throw new ApiError(400, 'Number of guests must be a positive whole number');
  }

  const session = await mongoose.startSession();
  let createdBookingId = null;

  try {
    await session.withTransaction(async () => {
      const room = await Room.findById(roomId).session(session);
      if (!room) {
        throw new ApiError(404, 'Room not found');
      }

      if (!room.isAvailable) {
        throw new ApiError(400, 'This room is currently unavailable for reservations');
      }

      if (guestsCount > room.maxGuests) {
        throw new ApiError(
          400,
          `Number of guests (${guestsCount}) exceeds the room capacity of ${room.maxGuests}`
        );
      }

      // Check overlapping blocking reservations inside the transaction
      const overlappingBooking = await Booking.findOne({
        room: room._id,
        status: { $in: BLOCKING_STATUSES },
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn },
      }).session(session);

      if (overlappingBooking) {
        throw new ApiError(409, 'Room is already reserved for one or more selected dates');
      }

      const pricePerNight = room.price;
      const totalPrice = Number((pricePerNight * numberOfNights).toFixed(2));

      const [created] = await Booking.create(
        [
          {
            user: req.user._id,
            room: room._id,
            checkIn,
            checkOut,
            numberOfNights,
            numberOfGuests: guestsCount,
            pricePerNight,
            totalPrice,
            status: BOOKING_STATUSES.PENDING,
            specialRequests: specialRequests ? String(specialRequests).trim() : '',
          },
        ],
        { session }
      );

      const lockDocs = nightKeys.map((dateKey) => ({
        room: room._id,
        date: dateKey,
        booking: created._id,
        lockKey: `${room._id.toString()}_${dateKey}`,
      }));

      // Unique lockKey index enforces atomic concurrency protection
      await ReservationLock.insertMany(lockDocs, { session });

      createdBookingId = created._id;
    });
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (isConcurrencyConflictError(err)) {
      throw new ApiError(409, 'Room is already reserved for one or more selected dates');
    }
    throw err;
  } finally {
    await session.endSession();
  }

  const booking = await Booking.findById(createdBookingId)
    .populate('room', 'title category price maxGuests images isAvailable')
    .populate('user', 'name email phone');

  res.status(201).json({
    success: true,
    message: 'Reservation created successfully',
    booking,
  });
});

// @desc    Get bookings for the currently logged-in guest
// @route   GET /api/bookings/my-bookings
// @access  Private
const getMyBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = { user: req.user._id };

  if (status && Object.values(BOOKING_STATUSES).includes(status)) {
    query.status = status;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('room', 'title category price maxGuests images isAvailable')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Booking.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    bookings,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

// @desc    Get single booking details (owner or admin only)
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('room', 'title category description price maxGuests amenities images isAvailable')
    .populate('user', 'name email phone address');

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const isOwner = booking.user && booking.user._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Forbidden: you do not have permission to view this booking');
  }

  res.status(200).json({
    success: true,
    booking,
  });
});

// @desc    Cancel a booking idempotently and release its reservation locks
// @route   PATCH /api/bookings/:id/cancel
// @access  Private
const cancelBooking = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  let updatedBooking = null;
  let alreadyCancelled = false;

  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);
      if (!booking) {
        throw new ApiError(404, 'Booking not found');
      }

      const isOwner = booking.user.toString() === req.user._id.toString();
      const isAdmin = req.user.role === ROLES.ADMIN;

      if (!isOwner && !isAdmin) {
        throw new ApiError(403, 'Forbidden: you can only cancel your own reservations');
      }

      if (
        [
          BOOKING_STATUSES.CHECKED_IN,
          BOOKING_STATUSES.CHECKED_OUT,
          BOOKING_STATUSES.COMPLETED,
        ].includes(booking.status)
      ) {
        throw new ApiError(
          400,
          `Reservations with status '${booking.status}' cannot be cancelled`
        );
      }

      if (booking.status === BOOKING_STATUSES.CANCELLED) {
        alreadyCancelled = true;
        updatedBooking = booking;
        return;
      }

      booking.status = BOOKING_STATUSES.CANCELLED;
      booking.cancelledAt = new Date();
      booking.cancelledBy = req.user._id;
      await booking.save({ session });

      await ReservationLock.deleteMany({ booking: booking._id }, { session });
      updatedBooking = booking;
    });
  } finally {
    await session.endSession();
  }

  const populated = await Booking.findById(updatedBooking._id)
    .populate('room', 'title category price maxGuests images')
    .populate('user', 'name email phone');

  res.status(200).json({
    success: true,
    message: alreadyCancelled
      ? 'Reservation was already cancelled'
      : 'Reservation cancelled successfully',
    booking: populated,
  });
});

// @desc    Get all bookings with search and filtering (Admin)
// @route   GET /api/bookings
// @access  Private/Admin
const getAllBookings = asyncHandler(async (req, res) => {
  const { search, status, fromDate, toDate, page = 1, limit = 20 } = req.query;

  const query = {};
  if (status && status !== 'all' && Object.values(BOOKING_STATUSES).includes(status)) {
    query.status = status;
  }

  if (fromDate) {
    const start = new Date(`${String(fromDate).slice(0, 10)}T00:00:00.000Z`);
    if (!Number.isNaN(start.getTime())) {
      query.checkIn = { ...(query.checkIn || {}), $gte: start };
    }
  }

  if (toDate) {
    const end = new Date(`${String(toDate).slice(0, 10)}T23:59:59.999Z`);
    if (!Number.isNaN(end.getTime())) {
      query.checkOut = { ...(query.checkOut || {}), $lte: end };
    }
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  let bookings = await Booking.find(query)
    .populate('room', 'title category price maxGuests images')
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 });

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
    bookings = bookings.filter(
      (b) =>
        regex.test(b._id.toString()) ||
        (b.user && (regex.test(b.user.name) || regex.test(b.user.email))) ||
        (b.room && regex.test(b.room.title))
    );
  }

  const total = bookings.length;
  const paginatedBookings = bookings.slice(skip, skip + limitNum);

  res.status(200).json({
    success: true,
    bookings: paginatedBookings,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
};
