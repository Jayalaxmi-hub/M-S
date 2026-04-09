const bcrypt = require('bcryptjs');
const { closeDB, connectDB } = require('../src/config/db');
const { ROLES } = require('../src/models/roles');

const CLEAR_EXISTING = String(process.env.SEED_CLEAR_EXISTING || '').toLowerCase() === 'true';

const upsertAndFetch = async (collection, filter, update) => {
  await collection.updateOne(filter, update, { upsert: true });
  return collection.findOne(filter);
};

const upsertUser = async (users, { fullName, email, password, role }) => {
  const passwordHash = await bcrypt.hash(password, 10);
  return upsertAndFetch(
    users,
    { email },
    {
      $set: {
        full_name: fullName,
        email,
        password_hash: passwordHash,
        role,
      },
      $setOnInsert: {
        created_at: new Date().toISOString(),
      },
    }
  );
};

const run = async () => {
  const db = await connectDB();

  if (!db) {
    throw new Error('Database connection is not available. Check backend/.env and MongoDB.');
  }

  const users = db.collection('users');
  const profiles = db.collection('profiles');
  const companies = db.collection('companies');
  const jobs = db.collection('jobs');
  const applications = db.collection('applications');

  if (CLEAR_EXISTING) {
    await Promise.all([
      applications.deleteMany({}),
      jobs.deleteMany({}),
      companies.deleteMany({}),
      profiles.deleteMany({}),
      users.deleteMany({}),
    ]);
  }

  const recruiter = await upsertUser(users, {
    fullName: 'Recruiter Demo',
    email: 'recruiter@example.com',
    password: 'Recruiter123',
    role: ROLES.RECRUITER,
  });

  const jobSeeker = await upsertUser(users, {
    fullName: 'Job Seeker Demo',
    email: 'jobseeker@example.com',
    password: 'JobSeeker123',
    role: ROLES.JOB_SEEKER,
  });

  await upsertUser(users, {
    fullName: 'Admin Demo',
    email: 'admin@example.com',
    password: 'Admin123',
    role: ROLES.ADMIN,
  });

  await profiles.updateOne(
    { user_id: jobSeeker._id },
    {
      $set: {
        skills: ['SEO', 'CRM', 'Lead Generation'],
        experience: '3 years in marketing operations and inside sales.',
        resume_url: 'https://example.com/resume/jobseeker',
        updated_at: new Date().toISOString(),
      },
      $setOnInsert: {
        user_id: jobSeeker._id,
        created_at: new Date().toISOString(),
      },
    },
    { upsert: true }
  );

  const companyResult = await upsertAndFetch(
    companies,
    { name: 'M&S Demo Company' },
    {
      $set: {
        name: 'M&S Demo Company',
        website: 'https://example.com',
        description: 'Demo company for local development and QA.',
        location: 'Bengaluru',
        created_by: recruiter._id,
      },
      $setOnInsert: {
        created_at: new Date().toISOString(),
      },
    }
  );

  const jobResult = await upsertAndFetch(
    jobs,
    { title: 'Senior Marketing Manager', company_id: companyResult._id },
    {
      $set: {
        title: 'Senior Marketing Manager',
        company_id: companyResult._id,
        location: 'Bengaluru',
        employment_type: 'full-time',
        description: 'Lead growth campaigns, funnel optimization, and recruiter collaboration.',
        salary_min: 1200000,
        salary_max: 1800000,
        created_by: recruiter._id,
      },
      $setOnInsert: {
        created_at: new Date().toISOString(),
      },
    }
  );

  await applications.updateOne(
    { job_id: jobResult._id, user_id: jobSeeker._id },
    {
      $set: {
        status: 'applied',
      },
      $setOnInsert: {
        job_id: jobResult._id,
        user_id: jobSeeker._id,
        created_at: new Date().toISOString(),
      },
    },
    { upsert: true }
  );

  console.log('Seed complete');
  console.log('Recruiter: recruiter@example.com / Recruiter123');
  console.log('Job seeker: jobseeker@example.com / JobSeeker123');
  console.log('Admin: admin@example.com / Admin123');
  await closeDB();
};

run().catch((error) => {
  console.error('Seed failed:', error);
  closeDB().catch(() => {});
  process.exit(1);
});
