const { register, login } = require('../services/auth.service');
const { ApiError } = require('../utils/api-error');
const { validateAuthPayload } = require('../models/user.model');

const registerController = async (req, res) => {
  const { fullName, email, password, role } = req.body;
  const validationError = validateAuthPayload({ fullName, email, password, role });

  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const payload = await register({ fullName, email, password, role });
  res.status(201).json({ success: true, ...payload });
};

const loginController = async (req, res) => {
  const { email, password } = req.body;
  const validationError = validateAuthPayload({ email, password }, true);

  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const payload = await login({ email, password });
  res.status(200).json({ success: true, ...payload });
};

const currentUserController = async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user.sub,
      email: req.user.email,
      role: req.user.role,
    },
  });
};

module.exports = {
  registerController,
  loginController,
  currentUserController,
};
