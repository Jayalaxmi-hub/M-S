const { getCollection } = require('../config/db');
const { ApiError } = require('../utils/api-error');
const { mapDocument } = require('./mongo.utils');

const createUser = async ({ fullName, email, passwordHash, role }) => {
  const users = getCollection('users');
  const document = {
    full_name: fullName,
    email: email.toLowerCase(),
    password_hash: passwordHash,
    role,
    created_at: new Date().toISOString(),
  };

  try {
    const result = await users.insertOne(document);
    return mapDocument({
      _id: result.insertedId,
      ...document,
    });
  } catch (error) {
    if (error && error.code === 11000) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    throw error;
  }
};

const findUserByEmail = async (email) => {
  const users = getCollection('users');
  const document = await users.findOne({ email: email.toLowerCase() });
  return mapDocument(document);
};

const listUsers = async () => {
  const users = getCollection('users');
  const documents = await users
    .find({}, { projection: { password_hash: 0 } })
    .sort({ created_at: -1 })
    .toArray();

  return documents.map(mapDocument);
};

module.exports = {
  createUser,
  findUserByEmail,
  listUsers,
};
