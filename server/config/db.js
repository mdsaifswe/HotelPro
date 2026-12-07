const mongoose = require('mongoose');

const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  const conn = await mongoose.connect(mongoUri, {
    autoIndex: true,
  });

  return conn;
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

const checkReplicaSetSupport = async () => {
  if (mongoose.connection.readyState !== 1) {
    return false;
  }
  try {
    const adminDb = mongoose.connection.db.admin();
    const hello = await adminDb.command({ hello: 1 });
    return Boolean(hello.setName || hello.isreplicaset || hello.msg === 'isdbgrid');
  } catch {
    return false;
  }
};

module.exports = {
  connectDB,
  disconnectDB,
  checkReplicaSetSupport,
};
