const express = require('express');
const { createJobController, listJobsController } = require('../controllers/job.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { ROLES } = require('../models/roles');
const { asyncHandler } = require('../utils/async-handler');

const router = express.Router();

router.get('/jobs', asyncHandler(listJobsController));
router.get('/', asyncHandler(listJobsController));
router.post(
  '/jobs',
  authenticate,
  authorize(ROLES.RECRUITER, ROLES.ADMIN),
  asyncHandler(createJobController)
);
router.post(
  '/',
  authenticate,
  authorize(ROLES.RECRUITER, ROLES.ADMIN),
  asyncHandler(createJobController)
);

module.exports = router;
