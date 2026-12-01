const mongoose = require('mongoose');

let cachedPromise = null;

/**
 * Connect to MongoDB using the MONGO_URI environment variable (cached for serverless).
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  if (!cachedPromise) {
    cachedPromise = mongoose.connect(uri).then((conn) => {
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    });
  }

  return cachedPromise;
};

module.exports = connectDB;
