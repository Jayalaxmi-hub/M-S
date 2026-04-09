const { isNonEmptyString, normalizeOptionalString, normalizeSalary } = require('../utils/validation');

const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote'];

const validateJobPayload = ({ title, companyId, location, employmentType, description, salaryMin, salaryMax }) => {
  if (!isNonEmptyString(title) || !isNonEmptyString(companyId) || !isNonEmptyString(location) || !isNonEmptyString(employmentType) || !isNonEmptyString(description)) {
    return 'title, companyId, location, employmentType, and description are required.';
  }

  if (!EMPLOYMENT_TYPES.includes(employmentType)) {
    return 'Invalid employmentType supplied.';
  }

  if (normalizeOptionalString(title).length > 160) {
    return 'title must be 160 characters or fewer.';
  }

  if (normalizeOptionalString(location).length > 120) {
    return 'location must be 120 characters or fewer.';
  }

  if (normalizeOptionalString(description).length > 4000) {
    return 'description must be 4000 characters or fewer.';
  }

  const normalizedSalaryMin = normalizeSalary(salaryMin);
  const normalizedSalaryMax = normalizeSalary(salaryMax);

  if (Number.isNaN(normalizedSalaryMin) || Number.isNaN(normalizedSalaryMax)) {
    return 'salaryMin and salaryMax must be valid numbers when provided.';
  }

  if (normalizedSalaryMin !== null && normalizedSalaryMin < 0) {
    return 'salaryMin cannot be negative.';
  }

  if (normalizedSalaryMax !== null && normalizedSalaryMax < 0) {
    return 'salaryMax cannot be negative.';
  }

  if (
    normalizedSalaryMin !== null &&
    normalizedSalaryMax !== null &&
    normalizedSalaryMin > normalizedSalaryMax
  ) {
    return 'salaryMin cannot be greater than salaryMax.';
  }

  return null;
};

module.exports = {
  EMPLOYMENT_TYPES,
  validateJobPayload,
};
