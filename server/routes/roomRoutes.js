const express = require('express');
const {
  getRooms,
  checkRoomAvailability,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { ROLES } = require('../config/constants');
const {
  mongoIdParam,
  roomValidator,
  roomUpdateValidator,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// Register /availability before /:id so it is never treated as a MongoId
router.get('/availability', checkRoomAvailability);
router.get('/', getRooms);
router.get('/:id', mongoIdParam('id'), getRoomById);

router.post('/', protect, authorize(ROLES.ADMIN), roomValidator, createRoom);
router.put('/:id', protect, authorize(ROLES.ADMIN), mongoIdParam('id'), roomUpdateValidator, updateRoom);
router.delete('/:id', protect, authorize(ROLES.ADMIN), mongoIdParam('id'), deleteRoom);

module.exports = router;
