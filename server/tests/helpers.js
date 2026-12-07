const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Room = require('../models/Room');
const { generateToken } = require('../utils/jwt');
const { ROLES } = require('../config/constants');

const futureDate = (daysFromToday) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
};

const createGuestUser = async (overrides = {}) => {
  const user = await User.create({
    name: 'Test Guest',
    email: `guest_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@example.com`,
    password: 'password123',
    role: ROLES.GUEST,
    isActive: true,
    ...overrides,
  });
  const token = generateToken(user);
  return { user, token };
};

const createAdminUser = async (overrides = {}) => {
  const user = await User.create({
    name: 'Test Admin',
    email: `admin_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@hotelpro.com`,
    password: 'adminpassword123',
    role: ROLES.ADMIN,
    isActive: true,
    ...overrides,
  });
  const token = generateToken(user);
  return { user, token };
};

const createSampleRoom = async (overrides = {}) => {
  return Room.create({
    title: `Deluxe Suite ${Math.random().toString(36).slice(2, 6)}`,
    category: 'Deluxe',
    description: 'A spacious luxury suite with king bed and ocean terrace.',
    price: 200,
    maxGuests: 3,
    amenities: ['High-Speed WiFi', 'Air Conditioning', 'Smart TV'],
    images: ['https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1200'],
    isAvailable: true,
    ...overrides,
  });
};

module.exports = {
  request,
  app,
  futureDate,
  createGuestUser,
  createAdminUser,
  createSampleRoom,
};
