const express = require('express');
const mongoose = require('mongoose');
const { checkReplicaSetSupport } = require('../config/db');

const router = express.Router();

// @desc    Health check endpoint
// @route   GET /api/health
// @access  Public
router.get('/', async (_req, res) => {
  const dbReadyState = mongoose.connection.readyState;
  const dbStatusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const replicaSetActive = await checkReplicaSetSupport();

  res.status(200).json({
    success: true,
    service: 'HotelPro API',
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatusMap[dbReadyState] || 'unknown',
      transactionsSupported: replicaSetActive,
    },
  });
});

module.exports = router;
