const { isValidUrl, normalizeOptionalString } = require('../utils/validation');

const validateProfilePayload = ({ skills, experience, resumeUrl }) => {
  if (skills !== undefined && !Array.isArray(skills)) {
    return 'skills must be an array.';
  }

  if (skills && skills.some((skill) => normalizeOptionalString(skill).length === 0)) {
    return 'skills cannot contain empty values.';
  }

  if (skills && skills.length > 25) {
    return 'skills must contain 25 items or fewer.';
  }

  if (normalizeOptionalString(experience).length > 2000) {
    return 'experience must be 2000 characters or fewer.';
  }

  if (!isValidUrl(resumeUrl)) {
    return 'resumeUrl must be a valid http or https URL.';
  }

  return null;
};

module.exports = {
  validateProfilePayload,
};
