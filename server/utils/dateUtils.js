const ApiError = require('./ApiError');
const { MAX_BOOKING_NIGHTS, MAX_ADVANCE_DAYS } = require('../config/constants');

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Normalizes a YYYY-MM-DD string (or ISO string starting with YYYY-MM-DD)
 * into UTC midnight (00:00:00.000Z), validating real calendar dates.
 */
const parseDateOnly = (value, fieldName = 'date') => {
  if (!value) {
    throw new ApiError(400, `${fieldName} is required`);
  }

  let dateStr = value;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new ApiError(400, `Invalid ${fieldName}`);
    }
    dateStr = value.toISOString().slice(0, 10);
  } else if (typeof value === 'string') {
    dateStr = value.trim().slice(0, 10);
  } else {
    throw new ApiError(400, `Invalid ${fieldName} format`);
  }

  const match = DATE_ONLY_REGEX.exec(dateStr);
  if (!match) {
    throw new ApiError(400, `${fieldName} must be in YYYY-MM-DD format`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const parsed = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new ApiError(400, `${fieldName} is not a valid calendar date`);
  }

  return parsed;
};

const getTodayUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
};

const formatDateOnly = (date) => {
  return new Date(date).toISOString().slice(0, 10);
};

const calculateNights = (checkInDate, checkOutDate) => {
  return Math.round((checkOutDate.getTime() - checkInDate.getTime()) / MS_PER_DAY);
};

/**
 * Enumerates every occupied night key [checkIn, checkOut) as YYYY-MM-DD strings.
 */
const enumerateNightKeys = (checkInDate, checkOutDate) => {
  const nights = calculateNights(checkInDate, checkOutDate);
  const keys = [];
  for (let i = 0; i < nights; i += 1) {
    const d = new Date(checkInDate.getTime() + i * MS_PER_DAY);
    keys.push(formatDateOnly(d));
  }
  return keys;
};

/**
 * Validates check-in and check-out date strings under the UTC date-only policy.
 */
const validateBookingDates = (checkInInput, checkOutInput, { allowPastCheckIn = false } = {}) => {
  const checkIn = parseDateOnly(checkInInput, 'checkIn');
  const checkOut = parseDateOnly(checkOutInput, 'checkOut');
  const today = getTodayUTC();

  if (!allowPastCheckIn && checkIn < today) {
    throw new ApiError(400, 'Check-in date cannot be in the past');
  }

  if (checkIn >= checkOut) {
    throw new ApiError(400, 'Check-out date must be at least one day after check-in date');
  }

  const numberOfNights = calculateNights(checkIn, checkOut);
  if (numberOfNights < 1) {
    throw new ApiError(400, 'Reservation must be for at least 1 night');
  }

  if (numberOfNights > MAX_BOOKING_NIGHTS) {
    throw new ApiError(400, `Reservation cannot exceed ${MAX_BOOKING_NIGHTS} nights`);
  }

  const maxFutureDate = new Date(today.getTime() + MAX_ADVANCE_DAYS * MS_PER_DAY);
  if (checkIn > maxFutureDate) {
    throw new ApiError(400, `Check-in date cannot be more than ${MAX_ADVANCE_DAYS} days in advance`);
  }

  const nightKeys = enumerateNightKeys(checkIn, checkOut);

  return {
    checkIn,
    checkOut,
    numberOfNights,
    nightKeys,
  };
};

module.exports = {
  parseDateOnly,
  getTodayUTC,
  formatDateOnly,
  calculateNights,
  enumerateNightKeys,
  validateBookingDates,
};
