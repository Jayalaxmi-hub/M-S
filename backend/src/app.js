const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const { getDatabaseStatus } = require('./config/db');
const apiRoutes = require('./routes');
const { ensureDatabaseConnection } = require('./middlewares/database.middleware');
const { notFoundHandler } = require('./middlewares/not-found.middleware');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();
const allowedOrigins = new Set([env.clientUrl]);

try {
  const clientUrl = new URL(env.clientUrl);

  if (clientUrl.hostname === 'localhost' || clientUrl.hostname === '127.0.0.1') {
    const alternateHostname = clientUrl.hostname === 'localhost' ? '127.0.0.1' : 'localhost';
    allowedOrigins.add(`${clientUrl.protocol}//${alternateHostname}${clientUrl.port ? `:${clientUrl.port}` : ''}`);
  }
} catch (error) {
  console.warn(`Invalid CLIENT_URL provided for CORS: ${env.clientUrl}`);
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS.`));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  const database = getDatabaseStatus();

  res.status(200).json({
    status: 'ok',
    message: 'M&S Hiring Platform API is running',
    timestamp: new Date().toISOString(),
    database,
  });
});

app.use('/api', ensureDatabaseConnection, apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
