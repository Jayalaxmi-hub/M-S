const { getCollection } = require('../config/db');
const { ApiError } = require('../utils/api-error');
const { mapDocument, mapId, toObjectId } = require('./mongo.utils');

const createApplication = async ({ jobId, userId }) => {
  const applications = getCollection('applications');
  const jobs = getCollection('jobs');
  const jobObjectId = toObjectId(jobId);
  const userObjectId = toObjectId(userId);

  if (!jobObjectId) {
    throw new ApiError(400, 'Invalid jobId supplied.');
  }

  const job = await jobs.findOne({ _id: jobObjectId });

  if (!job) {
    throw new ApiError(404, 'Job not found.');
  }

  const existingApplication = await applications.findOne({
    job_id: jobObjectId,
    user_id: userObjectId,
  });

  if (existingApplication) {
    throw new ApiError(409, 'You have already applied to this job.');
  }

  const document = {
    job_id: jobObjectId,
    user_id: userObjectId,
    status: 'applied',
    created_at: new Date().toISOString(),
  };

  const result = await applications.insertOne(document);
  return {
    ...mapDocument({
      _id: result.insertedId,
      ...document,
    }),
    job_id: mapId(document.job_id),
    user_id: mapId(document.user_id),
  };
};

const listApplicationsByUser = async (userId) => {
  const applications = getCollection('applications');
  const userObjectId = toObjectId(userId);

  if (!userObjectId) {
    return [];
  }

  return applications
    .aggregate([
      { $match: { user_id: userObjectId } },
      {
        $lookup: {
          from: 'jobs',
          localField: 'job_id',
          foreignField: '_id',
          as: 'job',
        },
      },
      { $unwind: '$job' },
      {
        $lookup: {
          from: 'companies',
          localField: 'job.company_id',
          foreignField: '_id',
          as: 'company',
        },
      },
      { $unwind: '$company' },
      { $sort: { created_at: -1 } },
      {
        $project: {
          _id: 1,
          status: 1,
          created_at: 1,
          job_id: { $toString: '$job_id' },
          user_id: { $toString: '$user_id' },
          title: '$job.title',
          location: '$job.location',
          employment_type: '$job.employment_type',
          company_name: '$company.name',
        },
      },
    ])
    .map((document) => mapDocument(document))
    .toArray();
};

const listApplicationsForRecruiter = async (recruiterId) => {
  const applications = getCollection('applications');
  const recruiterObjectId = toObjectId(recruiterId);

  if (!recruiterObjectId) {
    return [];
  }

  return applications
    .aggregate([
      {
        $lookup: {
          from: 'jobs',
          localField: 'job_id',
          foreignField: '_id',
          as: 'job',
        },
      },
      { $unwind: '$job' },
      { $match: { 'job.created_by': recruiterObjectId } },
      {
        $lookup: {
          from: 'users',
          localField: 'user_id',
          foreignField: '_id',
          as: 'applicant',
        },
      },
      { $unwind: '$applicant' },
      { $sort: { created_at: -1 } },
      {
        $project: {
          _id: 1,
          status: 1,
          created_at: 1,
          job_id: { $toString: '$job_id' },
          title: '$job.title',
          applicant_id: { $toString: '$applicant._id' },
          full_name: '$applicant.full_name',
          email: '$applicant.email',
        },
      },
    ])
    .map((document) => mapDocument(document))
    .toArray();
};

const listAllApplications = async () => {
  const applications = getCollection('applications');
  return applications
    .aggregate([
      {
        $lookup: {
          from: 'jobs',
          localField: 'job_id',
          foreignField: '_id',
          as: 'job',
        },
      },
      { $unwind: '$job' },
      {
        $lookup: {
          from: 'companies',
          localField: 'job.company_id',
          foreignField: '_id',
          as: 'company',
        },
      },
      { $unwind: '$company' },
      {
        $lookup: {
          from: 'users',
          localField: 'user_id',
          foreignField: '_id',
          as: 'applicant',
        },
      },
      { $unwind: '$applicant' },
      { $sort: { created_at: -1 } },
      {
        $project: {
          _id: 1,
          status: 1,
          created_at: 1,
          job_id: { $toString: '$job_id' },
          user_id: { $toString: '$user_id' },
          title: '$job.title',
          location: '$job.location',
          company_name: '$company.name',
          full_name: '$applicant.full_name',
          email: '$applicant.email',
        },
      },
    ])
    .map((document) => mapDocument(document))
    .toArray();
};

const updateApplicationStatus = async ({ applicationId, recruiterId, status }) => {
  const applications = getCollection('applications');
  const jobs = getCollection('jobs');
  const applicationObjectId = toObjectId(applicationId);
  const recruiterObjectId = toObjectId(recruiterId);

  if (!applicationObjectId || !recruiterObjectId) {
    return null;
  }

  const application = await applications.findOne({ _id: applicationObjectId });

  if (!application) {
    return null;
  }

  const job = await jobs.findOne({
    _id: application.job_id,
    created_by: recruiterObjectId,
  });

  if (!job) {
    return null;
  }

  await applications.updateOne(
    { _id: applicationObjectId },
    {
      $set: {
        status,
      },
    }
  );

  const updatedApplication = await applications.findOne({ _id: applicationObjectId });

  return {
    ...mapDocument(updatedApplication),
    job_id: mapId(updatedApplication.job_id),
    user_id: mapId(updatedApplication.user_id),
  };
};

module.exports = {
  createApplication,
  listApplicationsByUser,
  listApplicationsForRecruiter,
  listAllApplications,
  updateApplicationStatus,
};
