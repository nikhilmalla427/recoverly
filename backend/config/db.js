const mongoose = require('mongoose');
const config = require('./env');

/**
 * Establishes a MongoDB connection using Mongoose.
 * @param {string} [uri] Optional connection URI override (used in tests).
 */
async function connectDB(uri = config.mongoUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);
  if (config.nodeEnv !== 'test') {
    console.log(`MongoDB connected: ${conn.connection.host}`);
  }
  return conn.connection;
}

module.exports = connectDB;
