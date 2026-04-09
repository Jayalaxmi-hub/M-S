const { isNonEmptyString, isValidUrl, normalizeOptionalString } = require('../utils/validation');

const validateCompanyPayload = ({ name, website, location }) => {
  if (!isNonEmptyString(name) || !isNonEmptyString(location)) {
    return 'name and location are required.';
  }

  if (!isValidUrl(website)) {
    return 'website must be a valid http or https URL.';
  }

  if (normalizeOptionalString(name).length > 120) {
    return 'name must be 120 characters or fewer.';
  }

  if (normalizeOptionalString(location).length > 120) {
    return 'location must be 120 characters or fewer.';
  }

  return null;
};

module.exports = {
  validateCompanyPayload,
};
