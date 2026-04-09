const express = require('express');
const { authenticate } = require('../middlewares/auth.middleware');
const {
  registerController,
  loginController,
  currentUserController,
} = require('../controllers/auth.controller');
const { asyncHandler } = require('../utils/async-handler');

const router = express.Router();

router.post('/register', asyncHandler(registerController));
router.post('/login', asyncHandler(loginController));
router.get('/me', authenticate, asyncHandler(currentUserController));

module.exports = router;
