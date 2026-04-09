const {
  applyToJob,
  getUserApplications,
  getRecruiterApplications,
  changeApplicationStatus,
} = require('../services/application.service');
const { ApiError } = require('../utils/api-error');
const {
  validateApplyPayload,
  validateApplicationStatusPayload,
} = require('../models/application.model');

const createApplicationController = async (req, res) => {
  const { jobId } = req.body;
  const validationError = validateApplyPayload({ jobId });

  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const application = await applyToJob({
    jobId,
    userId: req.user.sub,
  });

  res.status(201).json({ success: true, application });
};

const listMyApplicationsController = async (req, res) => {
  const applications = await getUserApplications(req.user.sub);
  res.status(200).json({ success: true, applications });
};

const listRecruiterApplicationsController = async (req, res) => {
  const applications = await getRecruiterApplications(req.user.sub);
  res.status(200).json({ success: true, applications });
};

const updateApplicationStatusController = async (req, res) => {
  const { applicationId, status } = req.body;
  const validationError = validateApplicationStatusPayload({ applicationId, status });

  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const application = await changeApplicationStatus({
    applicationId,
    recruiterId: req.user.sub,
    status,
  });

  res.status(200).json({ success: true, application });
};

module.exports = {
  createApplicationController,
  listMyApplicationsController,
  listRecruiterApplicationsController,
  updateApplicationStatusController,
};
