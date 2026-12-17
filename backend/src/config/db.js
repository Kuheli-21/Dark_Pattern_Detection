const mongoose = require('mongoose');
const env = require('./env');
const logger = require('../utils/logger');

const connectDB = async (customUri) => {
  try {
    const uri = customUri || env.MONGO_URI;
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }
    // If URI omits a database path (e.g. mongodb+srv://host/?...), isolate into dark_pattern_db
    let hasExplicitDb = false;
    try {
      const parsed = new URL(uri.replace(/^mongodb\+srv:/i, 'https:').replace(/^mongodb:/i, 'http:'));
      hasExplicitDb = Boolean(parsed.pathname && parsed.pathname !== '/');
    } catch {
      hasExplicitDb = false;
    }

    const conn = await mongoose.connect(uri, hasExplicitDb ? {} : { dbName: 'dark_pattern_db' });
    logger.info(`MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return conn.connection;
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw error;
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected');
  } catch (error) {
    logger.error(`Error disconnecting MongoDB: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB };
