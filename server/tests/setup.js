const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');

let replSet;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_super_secret_jwt_key_for_hotelpro_suite_12345';
  process.env.JWT_EXPIRE = '1d';
  process.env.CLIENT_URL = 'http://localhost:5173';

  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });

  const uri = replSet.getUri();
  await mongoose.connect(uri, { autoIndex: true });

  // Ensure unique indexes (especially ReservationLock.lockKey) are built before concurrency tests
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.createIndexes())
  );
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (replSet) {
    await replSet.stop();
  }
});
