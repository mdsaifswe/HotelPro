const mongoose = require('mongoose');

/**
 * Atomic per-room, per-night lock document.
 * The unique lockKey (`${roomId}_${YYYY-MM-DD}`) enforces database-level
 * protection against concurrent double-bookings inside MongoDB transactions.
 */
const reservationLockSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
    },
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Lock date must be YYYY-MM-DD'],
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    lockKey: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

reservationLockSchema.index({ lockKey: 1 }, { unique: true });
reservationLockSchema.index({ booking: 1 });
reservationLockSchema.index({ room: 1, date: 1 });

module.exports = mongoose.model('ReservationLock', reservationLockSchema);
