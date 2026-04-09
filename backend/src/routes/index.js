const express = require('express');
const authRoutes = require('./auth.routes');
const jobRoutes = require('./job.routes');
const applicationRoutes = require('./application.routes');
const companyRoutes = require('./company.routes');
const profileRoutes = require('./profile.routes');
const adminRoutes = require('./admin.routes');

const router = express.Router();

router.use('/', authRoutes);
router.use('/', jobRoutes);
router.use('/', applicationRoutes);
router.use('/auth', authRoutes);
router.use('/jobs', jobRoutes);
router.use('/applications', applicationRoutes);
router.use('/companies', companyRoutes);
router.use('/profiles', profileRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
