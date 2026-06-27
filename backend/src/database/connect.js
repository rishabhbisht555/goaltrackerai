const mongoose = require('mongoose');
const { MONGODB_URI, NODE_ENV } = require('../config/env');

const connectDatabase = async () => {
  if (!MONGODB_URI) {
    console.warn('MONGODB_URI is not configured. Skipping database connection.');
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    if (NODE_ENV !== 'test') {
      console.log('MongoDB connected successfully');
    }
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

module.exports = connectDatabase;
