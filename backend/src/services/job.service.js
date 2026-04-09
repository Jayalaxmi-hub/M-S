const { createJob, listJobs } = require('../repositories/job.repository');
const { normalizeOptionalString, normalizeString, normalizeSalary } = require('../utils/validation');

const getAllJobs = () => listJobs();

const publishJob = ({ title, companyId, location, employmentType, description, salaryMin, salaryMax, createdBy }) =>
  createJob({
    title: normalizeString(title),
    companyId: normalizeString(companyId),
    location: normalizeString(location),
    employmentType,
    description: normalizeString(description),
    salaryMin: normalizeSalary(salaryMin),
    salaryMax: normalizeSalary(salaryMax),
    createdBy,
  });

module.exports = {
  getAllJobs,
  publishJob,
};
