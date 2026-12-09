const mongoose = require('mongoose');

let mongoMemoryServer = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (uri) {
    try {
      console.log(`Attempting to connect to configured MongoDB URI...`);
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000
      });
      console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.warn(`External MongoDB connection failed (${err.message}). Falling back to embedded MongoMemoryServer...`);
    }
  }

  // Fallback to embedded MongoMemoryServer so the app runs out-of-the-box seamlessly
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongoMemoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'ecoreport'
      }
    });
    const memoryUri = mongoMemoryServer.getUri();
    console.log(`Starting embedded MongoDB Memory Server at ${memoryUri}...`);
    const conn = await mongoose.connect(memoryUri);
    console.log(`Embedded MongoDB Connected successfully!`);
    return conn;
  } catch (memErr) {
    console.error('Failed to initialize MongoDB connection:', memErr);
    throw memErr;
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
};

module.exports = { connectDB, disconnectDB };
