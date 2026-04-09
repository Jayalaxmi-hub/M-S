const { ROLES } = require('./roles');
const { isNonEmptyString, isValidEmail, normalizeOptionalString } = require('../utils/validation');

const validateAuthPayload = ({ fullName, email, password, role }, isLogin = false) => {
  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return 'email and password are required.';
  }

  if (!isValidEmail(email)) {
    return 'A valid email is required.';
  }

  if (normalizeOptionalString(password).length < 6) {
    return 'password must be at least 6 characters.';
  }

  if (isLogin) {
    return null;
  }

  if (!isNonEmptyString(fullName) || !isNonEmptyString(role)) {
    return 'fullName, email, password, and role are required.';
  }

  if (normalizeOptionalString(fullName).length > 120) {
    return 'fullName must be 120 characters or fewer.';
  }

  if (!Object.values(ROLES).includes(role)) {
    return 'Invalid role supplied.';
  }

  return null;
};

module.exports = {
  validateAuthPayload,
};
