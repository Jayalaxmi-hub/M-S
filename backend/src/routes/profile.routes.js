const express = require('express');
const { getMyProfileController, upsertMyProfileController } = require('../controllers/profile.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { ROLES } = require('../models/roles');
const { asyncHandler } = require('../utils/async-handler');

const router = express.Router();

router.get('/me', authenticate, authorize(ROLES.JOB_SEEKER), asyncHandler(getMyProfileController));
router.put('/me', authenticate, authorize(ROLES.JOB_SEEKER), asyncHandler(upsertMyProfileController));

module.exports = router;
