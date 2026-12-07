const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { generateToken } = require('../utils/jwt');
const { ROLES } = require('../config/constants');
const { pickAllowedFields } = require('../utils/sanitize');

// @desc    Register a new guest user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists');
  }

  // Strictly enforce guest role on public registration (ignore any role/isActive in payload)
  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone: phone || '',
    role: ROLES.GUEST,
    isActive: true,
  });

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    token,
    user: user.toJSON(),
  });
});

// @desc    Authenticate user and return JWT
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact an administrator.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    token,
    user: user.toJSON(),
  });
});

// @desc    Get currently authenticated user's profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

// @desc    Update currently authenticated user's profile
// @route   PATCH /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = pickAllowedFields(req.body, ['name', 'phone', 'address', 'password']);

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (allowedUpdates.name !== undefined) user.name = allowedUpdates.name;
  if (allowedUpdates.phone !== undefined) user.phone = allowedUpdates.phone;
  if (allowedUpdates.address !== undefined) user.address = allowedUpdates.address;
  if (allowedUpdates.password !== undefined && allowedUpdates.password !== '') {
    user.password = allowedUpdates.password;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: user.toJSON(),
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
};
