const { body, param, validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');
const { BOOKING_STATUSES, ROOM_CATEGORIES } = require('../config/constants');

const handleValidationErrors = (req, _res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new ApiError(400, errors.map((e) => e.message).join('. '), errors));
  }
  return next();
};

const mongoIdParam = (paramName = 'id') => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName} identifier`),
  handleValidationErrors,
];

const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be between 6 and 128 characters'),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 25 })
    .withMessage('Phone cannot exceed 25 characters'),
  handleValidationErrors,
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

const profileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 25 })
    .withMessage('Phone cannot exceed 25 characters'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address cannot exceed 200 characters'),
  body('password')
    .optional()
    .isLength({ min: 6, max: 128 })
    .withMessage('New password must be between 6 and 128 characters'),
  handleValidationErrors,
];

const roomValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Room title is required')
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('category')
    .optional()
    .isIn(ROOM_CATEGORIES)
    .withMessage(`Category must be one of: ${ROOM_CATEGORIES.join(', ')}`),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 1, max: 100000 })
    .withMessage('Price must be between 1 and 100000'),
  body('maxGuests')
    .notEmpty()
    .withMessage('Maximum guests is required')
    .isInt({ min: 1, max: 20 })
    .withMessage('Maximum guests must be an integer between 1 and 20'),
  body('amenities')
    .isArray({ min: 1, max: 25 })
    .withMessage('Amenities must be a non-empty list'),
  body('images')
    .isArray({ min: 1, max: 10 })
    .withMessage('At least one image URL is required'),
  body('isAvailable').optional().isBoolean().withMessage('isAvailable must be a boolean'),
  body('featured').optional().isBoolean().withMessage('featured must be a boolean'),
  handleValidationErrors,
];

const roomUpdateValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('category')
    .optional()
    .isIn(ROOM_CATEGORIES)
    .withMessage(`Category must be one of: ${ROOM_CATEGORIES.join(', ')}`),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('price')
    .optional()
    .isFloat({ min: 1, max: 100000 })
    .withMessage('Price must be between 1 and 100000'),
  body('maxGuests')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Maximum guests must be an integer between 1 and 20'),
  body('amenities')
    .optional()
    .isArray({ min: 1, max: 25 })
    .withMessage('Amenities must be a non-empty list'),
  body('images')
    .optional()
    .isArray({ min: 1, max: 10 })
    .withMessage('At least one image URL is required'),
  body('isAvailable').optional().isBoolean().withMessage('isAvailable must be a boolean'),
  body('featured').optional().isBoolean().withMessage('featured must be a boolean'),
  handleValidationErrors,
];

const bookingValidator = [
  body('roomId').isMongoId().withMessage('Valid roomId is required'),
  body('checkIn').notEmpty().withMessage('checkIn date is required'),
  body('checkOut').notEmpty().withMessage('checkOut date is required'),
  body('numberOfGuests')
    .notEmpty()
    .withMessage('numberOfGuests is required')
    .isInt({ min: 1, max: 20 })
    .withMessage('numberOfGuests must be an integer between 1 and 20'),
  body('specialRequests')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Special requests cannot exceed 500 characters'),
  handleValidationErrors,
];

const bookingStatusValidator = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(Object.values(BOOKING_STATUSES))
    .withMessage(`Status must be one of: ${Object.values(BOOKING_STATUSES).join(', ')}`),
  handleValidationErrors,
];

const adminUserUpdateValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 25 })
    .withMessage('Phone cannot exceed 25 characters'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address cannot exceed 200 characters'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  mongoIdParam,
  registerValidator,
  loginValidator,
  profileValidator,
  roomValidator,
  roomUpdateValidator,
  bookingValidator,
  bookingStatusValidator,
  adminUserUpdateValidator,
};
