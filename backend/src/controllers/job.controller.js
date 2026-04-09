const { getAllJobs, publishJob } = require('../services/job.service');
const { ApiError } = require('../utils/api-error');
const { validateJobPayload } = require('../models/job.model');

const listJobsController = async (req, res) => {
  const jobs = await getAllJobs();
  res.status(200).json({ success: true, jobs });
};

const createJobController = async (req, res) => {
  const { title, companyId, location, employmentType, description, salaryMin, salaryMax } = req.body;
  const validationError = validateJobPayload({
    title,
    companyId,
    location,
    employmentType,
    description,
    salaryMin,
    salaryMax,
  });

  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const job = await publishJob({
    title,
    companyId,
    location,
    employmentType,
    description,
    salaryMin,
    salaryMax,
    createdBy: req.user.sub,
  });

  res.status(201).json({ success: true, job });
};

module.exports = {
  listJobsController,
  createJobController,
};
