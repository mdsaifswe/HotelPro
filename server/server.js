const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = require('./app');
const { connectDB, disconnectDB, checkReplicaSetSupport } = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET environment variable is required');
    }

    await connectDB();
    const replicaSetActive = await checkReplicaSetSupport();

    console.log(`MongoDB connected (transactions supported: ${replicaSetActive})`);
    if (!replicaSetActive) {
      console.warn(
        'WARNING: MongoDB is not running as a replica set. Transactional booking creation requires a replica set.'
      );
    }

    const server = app.listen(PORT, () => {
      console.log(`HotelPro API server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
