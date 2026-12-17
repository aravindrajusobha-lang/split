const mongoose = require('mongoose');
const config = require('./index');
const logger = require('../utils/logger');

const connectDB = async () => {
  await mongoose.connect(config.mongoUri);
  logger.info('MongoDB connected');
};

module.exports = connectDB;

