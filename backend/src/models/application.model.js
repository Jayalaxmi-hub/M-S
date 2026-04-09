const APPLICATION_STATUSES = ['applied', 'reviewing', 'shortlisted', 'rejected', 'hired'];

const { isNonEmptyString } = require('../utils/validation');

const validateApplyPayload = ({ jobId }) => {
  if (!isNonEmptyString(jobId)) {
    return 'jobId is required.';
  }

  return null;
};

const validateApplicationStatusPayload = ({ applicationId, status }) => {
  if (!isNonEmptyString(applicationId) || !isNonEmptyString(status)) {
    return 'applicationId and status are required.';
  }

  if (!APPLICATION_STATUSES.includes(status)) {
    return 'Invalid application status supplied.';
  }

  return null;
};

module.exports = {
  APPLICATION_STATUSES,
  validateApplyPayload,
  validateApplicationStatusPayload,
};
