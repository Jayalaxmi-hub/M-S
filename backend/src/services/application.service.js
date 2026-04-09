const {
  createApplication,
  listApplicationsByUser,
  listApplicationsForRecruiter,
  updateApplicationStatus,
} = require('../repositories/application.repository');
const { ApiError } = require('../utils/api-error');
const { normalizeString } = require('../utils/validation');

const applyToJob = ({ jobId, userId }) => createApplication({ jobId: normalizeString(jobId), userId });

const getUserApplications = (userId) => listApplicationsByUser(userId);

const getRecruiterApplications = (recruiterId) => listApplicationsForRecruiter(recruiterId);

const changeApplicationStatus = async ({ applicationId, recruiterId, status }) => {
  const application = await updateApplicationStatus({
    applicationId: normalizeString(applicationId),
    recruiterId,
    status: normalizeString(status),
  });

  if (!application) {
    throw new ApiError(404, 'Application not found for this recruiter.');
  }

  return application;
};

module.exports = {
  applyToJob,
  getUserApplications,
  getRecruiterApplications,
  changeApplicationStatus,
};
