const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '../../.env'),
});

const env = {
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || '',
  mongodbDbName: process.env.MONGODB_DB_NAME || 'ms_hiring_platform',
  mongodbServerSelectionTimeoutMs: Number(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS) || 5000,
  mongodbConnectTimeoutMs: Number(process.env.MONGODB_CONNECT_TIMEOUT_MS) || 5000,
  jwtSecret: process.env.JWT_SECRET || 'change-this-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

module.exports = {
  env,
};
