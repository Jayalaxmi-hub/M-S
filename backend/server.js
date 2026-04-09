const app = require('./src/app');
const { connectDB } = require('./src/config/db');
const { env } = require('./src/config/env');

const startServer = async () => {
  try {
    try {
      await connectDB();
    } catch (error) {
      console.warn('Database startup failed. The API will run in degraded mode until MongoDB becomes available.');
      console.warn(error.message);
    }

    app.listen(env.port, () => {
      console.log(`Server is running on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
