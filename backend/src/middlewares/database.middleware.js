const { connectDB, getDatabaseStatus } = require('../config/db');

const ensureDatabaseConnection = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    const status = getDatabaseStatus();

    res.status(503).json({
      success: false,
      message: 'Database is unavailable. Please try again shortly.',
      database: status,
    });
  }
};

module.exports = {
  ensureDatabaseConnection,
};
