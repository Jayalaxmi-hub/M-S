const MAX_TEXT_LENGTH = 5000;

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const normalizeString = (value) => {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim();
};

const normalizeOptionalString = (value) => {
  const normalized = normalizeString(value);
  return normalized;
};

const normalizeEmail = (value) => normalizeString(value).toLowerCase();

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(value));

const isValidUrl = (value) => {
  const normalized = normalizeOptionalString(value);

  if (!normalized) {
    return true;
  }

  try {
    const url = new URL(normalized);
    return ['http:', 'https:'].includes(url.protocol);
  } catch (error) {
    return false;
  }
};

const normalizeSkills = (skills) => {
  if (!Array.isArray(skills)) {
    return [];
  }

  return [...new Set(skills.map((skill) => normalizeString(skill)).filter(Boolean))];
};

const normalizeSalary = (value) => {
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : NaN;
};

const hasTextWithinLimit = (value, maxLength = MAX_TEXT_LENGTH) =>
  normalizeOptionalString(value).length <= maxLength;

module.exports = {
  MAX_TEXT_LENGTH,
  hasTextWithinLimit,
  isNonEmptyString,
  isValidEmail,
  isValidUrl,
  normalizeEmail,
  normalizeOptionalString,
  normalizeSalary,
  normalizeSkills,
  normalizeString,
};
