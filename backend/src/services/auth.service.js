const bcrypt = require('bcryptjs');
const { createUser, findUserByEmail } = require('../repositories/user.repository');
const { signToken } = require('../utils/jwt');
const { ApiError } = require('../utils/api-error');
const { normalizeEmail, normalizeString } = require('../utils/validation');

const sanitizeUser = (user) => ({
  id: user.id,
  fullName: user.full_name,
  email: user.email,
  role: user.role,
  createdAt: user.created_at,
});

const register = async ({ fullName, email, password, role }) => {
  const normalizedEmail = normalizeEmail(email);
  const existingUser = await findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({
    fullName: normalizeString(fullName),
    email: normalizedEmail,
    passwordHash,
    role,
  });
  const token = signToken({ sub: user.id, email: user.email, role: user.role });

  return {
    token,
    user: sanitizeUser(user),
  };
};

const login = async ({ email, password }) => {
  const user = await findUserByEmail(normalizeEmail(email));

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken({ sub: user.id, email: user.email, role: user.role });

  return {
    token,
    user: sanitizeUser(user),
  };
};

module.exports = {
  register,
  login,
};
