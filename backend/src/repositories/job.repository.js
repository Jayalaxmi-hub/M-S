const { getCollection } = require('../config/db');
const { ApiError } = require('../utils/api-error');
const { mapDocument, mapId, toObjectId } = require('./mongo.utils');
const { normalizeSalary } = require('../utils/validation');

const listJobs = async () => {
  const jobs = getCollection('jobs');
  return jobs
    .aggregate([
      {
        $lookup: {
          from: 'companies',
          localField: 'company_id',
          foreignField: '_id',
          as: 'company',
        },
      },
      { $unwind: '$company' },
      { $sort: { created_at: -1 } },
      {
        $project: {
          _id: 1,
          title: 1,
          location: 1,
          employment_type: 1,
          description: 1,
          salary_min: 1,
          salary_max: 1,
          created_at: 1,
          created_by: { $toString: '$created_by' },
          company_id: { $toString: '$company._id' },
          company_name: '$company.name',
          company_website: '$company.website',
        },
      },
    ])
    .map((document) => mapDocument(document))
    .toArray();
};

const createJob = async ({ title, companyId, location, employmentType, description, salaryMin, salaryMax, createdBy }) => {
  const jobs = getCollection('jobs');
  const companies = getCollection('companies');
  const companyObjectId = toObjectId(companyId);
  const createdByObjectId = toObjectId(createdBy);

  if (!companyObjectId) {
    throw new ApiError(400, 'Invalid companyId supplied.');
  }

  const company = await companies.findOne({ _id: companyObjectId });

  if (!company) {
    throw new ApiError(404, 'Company not found.');
  }

  const document = {
    title,
    company_id: companyObjectId,
    location,
    employment_type: employmentType,
    description,
    salary_min: normalizeSalary(salaryMin),
    salary_max: normalizeSalary(salaryMax),
    created_by: createdByObjectId,
    created_at: new Date().toISOString(),
  };

  const result = await jobs.insertOne(document);
  return {
    ...mapDocument({
      _id: result.insertedId,
      ...document,
    }),
    company_id: mapId(document.company_id),
    created_by: mapId(document.created_by),
  };
};

module.exports = {
  listJobs,
  createJob,
};
