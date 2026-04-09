const express = require('express');
const {
  createApplicationController,
  listMyApplicationsController,
  listRecruiterApplicationsController,
  updateApplicationStatusController,
} = require('../controllers/application.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { ROLES } = require('../models/roles');
const { asyncHandler } = require('../utils/async-handler');

const router = express.Router();

router.post('/apply', authenticate, authorize(ROLES.JOB_SEEKER), asyncHandler(createApplicationController));
router.get('/applications', authenticate, authorize(ROLES.JOB_SEEKER), asyncHandler(listMyApplicationsController));
router.get(
  '/applicants',
  authenticate,
  authorize(ROLES.RECRUITER, ROLES.ADMIN),
  asyncHandler(listRecruiterApplicationsController)
);
router.put(
  '/application-status',
  authenticate,
  authorize(ROLES.RECRUITER, ROLES.ADMIN),
  asyncHandler(updateApplicationStatusController)
);

router.post('/', authenticate, authorize(ROLES.JOB_SEEKER), asyncHandler(createApplicationController));
router.get('/me', authenticate, authorize(ROLES.JOB_SEEKER), asyncHandler(listMyApplicationsController));
router.get('/recruiter', authenticate, authorize(ROLES.RECRUITER, ROLES.ADMIN), asyncHandler(listRecruiterApplicationsController));
router.put('/status', authenticate, authorize(ROLES.RECRUITER, ROLES.ADMIN), asyncHandler(updateApplicationStatusController));

module.exports = router;
