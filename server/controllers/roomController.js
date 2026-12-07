const asyncHandler = require('express-async-handler');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const ApiError = require('../utils/ApiError');
const { BLOCKING_STATUSES } = require('../config/constants');
const { validateBookingDates, formatDateOnly } = require('../utils/dateUtils');
const { escapeRegex, pickAllowedFields } = require('../utils/sanitize');

const ALLOWED_ROOM_FIELDS = [
  'title',
  'category',
  'description',
  'price',
  'maxGuests',
  'amenities',
  'images',
  'isAvailable',
  'featured',
];

// @desc    List rooms with search, filtering, and pagination
// @route   GET /api/rooms
// @access  Public
const getRooms = asyncHandler(async (req, res) => {
  const {
    search,
    minPrice,
    maxPrice,
    guests,
    amenities,
    category,
    available,
    featured,
    checkIn,
    checkOut,
    sort = 'newest',
    page = 1,
    limit = 9,
  } = req.query;

  const query = {};

  if (available === 'true') {
    query.isAvailable = true;
  } else if (available === 'false') {
    query.isAvailable = false;
  }

  if (featured === 'true') {
    query.featured = true;
  }

  if (category && category !== 'all') {
    query.category = category;
  }

  if (search && String(search).trim()) {
    const safePattern = new RegExp(escapeRegex(String(search).trim()), 'i');
    query.$or = [{ title: safePattern }, { description: safePattern }, { category: safePattern }];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined && minPrice !== '') {
      query.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      query.price.$lte = Number(maxPrice);
    }
  }

  if (guests !== undefined && guests !== '') {
    query.maxGuests = { $gte: Number(guests) };
  }

  if (amenities) {
    const amenityList = Array.isArray(amenities)
      ? amenities
      : String(amenities)
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean);
    if (amenityList.length > 0) {
      query.$and = amenityList.map((a) => ({
        amenities: { $regex: `^${escapeRegex(a)}$`, $options: 'i' },
      }));
    }
  }

  // Optional date-range availability filter
  if (checkIn && checkOut) {
    const { checkIn: parsedIn, checkOut: parsedOut } = validateBookingDates(checkIn, checkOut);
    const conflictingRoomIds = await Booking.distinct('room', {
      status: { $in: BLOCKING_STATUSES },
      checkIn: { $lt: parsedOut },
      checkOut: { $gt: parsedIn },
    });
    query._id = { $nin: conflictingRoomIds };
    query.isAvailable = true;
  }

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    guests_desc: { maxGuests: -1 },
    newest: { createdAt: -1 },
  };
  const sortOption = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
  const skip = (pageNum - 1) * limitNum;

  const [rooms, total] = await Promise.all([
    Room.find(query).sort(sortOption).skip(skip).limit(limitNum),
    Room.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    rooms,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

// @desc    Check room availability for a date range
// @route   GET /api/rooms/availability
// @access  Public
const checkRoomAvailability = asyncHandler(async (req, res) => {
  const { roomId, checkIn, checkOut, guests } = req.query;

  if (!checkIn || !checkOut) {
    throw new ApiError(400, 'Both checkIn and checkOut dates are required');
  }

  const { checkIn: parsedIn, checkOut: parsedOut, numberOfNights } = validateBookingDates(
    checkIn,
    checkOut
  );

  if (roomId) {
    const room = await Room.findById(roomId);
    if (!room) {
      throw new ApiError(404, 'Room not found');
    }

    if (!room.isAvailable) {
      return res.status(200).json({
        success: true,
        available: false,
        reason: 'This room is currently disabled for bookings',
        room,
        numberOfNights,
        totalPrice: Number((room.price * numberOfNights).toFixed(2)),
      });
    }

    if (guests && Number(guests) > room.maxGuests) {
      return res.status(200).json({
        success: true,
        available: false,
        reason: `Maximum guest capacity for this room is ${room.maxGuests}`,
        room,
        numberOfNights,
        totalPrice: Number((room.price * numberOfNights).toFixed(2)),
      });
    }

    const overlappingBooking = await Booking.findOne({
      room: room._id,
      status: { $in: BLOCKING_STATUSES },
      checkIn: { $lt: parsedOut },
      checkOut: { $gt: parsedIn },
    });

    const isAvailable = !overlappingBooking;

    return res.status(200).json({
      success: true,
      available: isAvailable,
      reason: isAvailable ? 'Room is available for your selected dates' : 'Room is already reserved for overlapping dates',
      room,
      numberOfNights,
      totalPrice: Number((room.price * numberOfNights).toFixed(2)),
    });
  }

  // General availability search across all rooms
  const conflictingRoomIds = await Booking.distinct('room', {
    status: { $in: BLOCKING_STATUSES },
    checkIn: { $lt: parsedOut },
    checkOut: { $gt: parsedIn },
  });

  const filter = {
    isAvailable: true,
    _id: { $nin: conflictingRoomIds },
  };
  if (guests) {
    filter.maxGuests = { $gte: Number(guests) };
  }

  const availableRooms = await Room.find(filter).sort({ price: 1 });

  return res.status(200).json({
    success: true,
    numberOfNights,
    count: availableRooms.length,
    rooms: availableRooms,
  });
});

// @desc    Get single room by ID with upcoming reserved date ranges
// @route   GET /api/rooms/:id
// @access  Public
const getRoomById = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    throw new ApiError(404, 'Room not found');
  }

  const upcomingBookings = await Booking.find({
    room: room._id,
    status: { $in: BLOCKING_STATUSES },
    checkOut: { $gte: new Date() },
  })
    .select('checkIn checkOut status')
    .sort({ checkIn: 1 });

  const reservedRanges = upcomingBookings.map((b) => ({
    checkIn: formatDateOnly(b.checkIn),
    checkOut: formatDateOnly(b.checkOut),
  }));

  res.status(200).json({
    success: true,
    room,
    reservedRanges,
  });
});

// @desc    Create a new room
// @route   POST /api/rooms
// @access  Private/Admin
const createRoom = asyncHandler(async (req, res) => {
  const payload = pickAllowedFields(req.body, ALLOWED_ROOM_FIELDS);
  const room = await Room.create(payload);

  res.status(201).json({
    success: true,
    message: 'Room created successfully',
    room,
  });
});

// @desc    Update a room
// @route   PUT /api/rooms/:id
// @access  Private/Admin
const updateRoom = asyncHandler(async (req, res) => {
  const payload = pickAllowedFields(req.body, ALLOWED_ROOM_FIELDS);

  const room = await Room.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  if (!room) {
    throw new ApiError(404, 'Room not found');
  }

  res.status(200).json({
    success: true,
    message: 'Room updated successfully',
    room,
  });
});

// @desc    Delete a room (blocked if active/blocking bookings exist)
// @route   DELETE /api/rooms/:id
// @access  Private/Admin
const deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    throw new ApiError(404, 'Room not found');
  }

  const activeBookingsCount = await Booking.countDocuments({
    room: room._id,
    status: { $in: BLOCKING_STATUSES },
  });

  if (activeBookingsCount > 0) {
    throw new ApiError(
      409,
      `Cannot delete room with ${activeBookingsCount} active reservation(s). Disable room availability instead.`
    );
  }

  await room.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Room deleted successfully',
  });
});

module.exports = {
  getRooms,
  checkRoomAvailability,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
};
