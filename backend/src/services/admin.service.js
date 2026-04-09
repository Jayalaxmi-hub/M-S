const { listUsers } = require('../repositories/user.repository');
const { listJobs } = require('../repositories/job.repository');
const { listCompanies } = require('../repositories/company.repository');
const { listAllApplications } = require('../repositories/application.repository');

const getPlatformOverview = async () => {
  const [users, jobs, companies, applications] = await Promise.all([
    listUsers(),
    listJobs(),
    listCompanies(),
    listAllApplications(),
  ]);

  return {
    metrics: {
      users: users.length,
      jobs: jobs.length,
      companies: companies.length,
      applications: applications.length,
      recruiters: users.filter((user) => user.role === 'recruiter').length,
      jobSeekers: users.filter((user) => user.role === 'job_seeker').length,
    },
    users,
    jobs,
    companies,
    applications,
  };
};

module.exports = {
  getPlatformOverview,
};
