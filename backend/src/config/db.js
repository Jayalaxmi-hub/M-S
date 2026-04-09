const { MongoClient, ObjectId } = require('mongodb');
const { env } = require('./env');

let client = null;
let db = null;
let connectionPromise = null;
let databaseStatus = {
  ready: false,
  message: 'Database has not been initialized yet.',
};

const ensureIndexes = async (database) => {
  await Promise.all([
    database.collection('users').createIndex({ email: 1 }, { unique: true }),
    database.collection('profiles').createIndex({ user_id: 1 }, { unique: true }),
    database.collection('companies').createIndex({ name: 1 }, { unique: true }),
    database.collection('companies').createIndex({ created_by: 1 }),
    database.collection('jobs').createIndex({ company_id: 1 }),
    database.collection('jobs').createIndex({ created_by: 1 }),
    database.collection('applications').createIndex({ job_id: 1 }),
    database.collection('applications').createIndex({ user_id: 1 }),
    database.collection('applications').createIndex({ job_id: 1, user_id: 1 }, { unique: true }),
  ]);
};

const connectDB = async () => {
  if (!env.mongodbUri) {
    databaseStatus = {
      ready: false,
      message: 'MONGODB_URI is not set.',
    };
    console.warn('MONGODB_URI is not set. API routes that require MongoDB will stay unavailable.');
    return null;
  }

  if (db) {
    return db;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  databaseStatus = {
    ready: false,
    message: 'Connecting to database...',
  };

  connectionPromise = (async () => {
    const nextClient = new MongoClient(env.mongodbUri, {
      serverSelectionTimeoutMS: env.mongodbServerSelectionTimeoutMs,
      connectTimeoutMS: env.mongodbConnectTimeoutMs,
    });

    try {
      await nextClient.connect();
      const nextDb = nextClient.db(env.mongodbDbName);
      await nextDb.command({ ping: 1 });
      await ensureIndexes(nextDb);

      client = nextClient;
      db = nextDb;
      databaseStatus = {
        ready: true,
        message: 'Database connected.',
      };
      console.log('Database connected');
      return db;
    } catch (error) {
      databaseStatus = {
        ready: false,
        message: error.message || 'Database connection failed.',
      };
      db = null;
      client = null;

      try {
        await nextClient.close();
      } catch (closeError) {
        // Ignore close failures after unsuccessful connection attempts.
      }

      throw error;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
};

const getDB = () => {
  if (!db) {
    const error = new Error('Database connection has not been initialized.');
    error.statusCode = 500;
    throw error;
  }

  return db;
};

const getCollection = (name) => getDB().collection(name);

const getDatabaseStatus = () => databaseStatus;

const closeDB = async () => {
  if (!client) {
    db = null;
    connectionPromise = null;
    databaseStatus = {
      ready: false,
      message: 'Database connection closed.',
    };
    return;
  }

  await client.close();
  client = null;
  db = null;
  connectionPromise = null;
  databaseStatus = {
    ready: false,
    message: 'Database connection closed.',
  };
};

module.exports = {
  closeDB,
  connectDB,
  getDB,
  getCollection,
  getDatabaseStatus,
  ObjectId,
};
