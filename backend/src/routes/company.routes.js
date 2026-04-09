const express = require('express');
const { listCompaniesController, createCompanyController } = require('../controllers/company.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { ROLES } = require('../models/roles');
const { asyncHandler } = require('../utils/async-handler');

const router = express.Router();

router.get('/', asyncHandler(listCompaniesController));
router.post(
  '/',
  authenticate,
  authorize(ROLES.RECRUITER, ROLES.ADMIN),
  asyncHandler(createCompanyController)
);

module.exports = router;
