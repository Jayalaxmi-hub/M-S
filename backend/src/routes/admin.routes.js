const express = require('express');
const { getAdminOverviewController } = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { ROLES } = require('../models/roles');
const { asyncHandler } = require('../utils/async-handler');

const router = express.Router();

router.get(
  '/overview',
  authenticate,
  authorize(ROLES.ADMIN),
  asyncHandler(getAdminOverviewController)
);

module.exports = router;
