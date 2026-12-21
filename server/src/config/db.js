const mongoose = require('mongoose');

let mongoMemoryServer = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  const isProduction = process.env.NODE_ENV === 'production';

  // In production we NEVER silently fall back to an in-memory database,
  // because all data would be lost on every restart.
  if (isProduction && !uri) {
    throw new Error('MONGODB_URI is required in production. Set it to your MongoDB Atlas connection string.');
  }

  if (uri) {
    try {
      console.log('Attempting to connect to configured MongoDB URI...');
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: isProduction ? 15000 : 4000
      });
      console.log(`MongoDB Connected successfully: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      if (isProduction) {
        throw new Error(
          `MongoDB connection failed: ${err.message}. Check MONGODB_URI, the database password, and Atlas Network Access (0.0.0.0/0).`
        );
      }
      console.warn(`External MongoDB connection failed (${err.message}). Falling back to embedded MongoMemoryServer...`);
    }
  }

  // Development / test only: embedded MongoMemoryServer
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
    console.log('Embedded MongoDB Connected successfully!');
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
