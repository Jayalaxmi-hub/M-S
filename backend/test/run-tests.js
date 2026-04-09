const assert = require('node:assert/strict');

const { validateAuthPayload } = require('../src/models/user.model');
const { validateCompanyPayload } = require('../src/models/company.model');
const { validateJobPayload } = require('../src/models/job.model');
const {
  validateApplyPayload,
  validateApplicationStatusPayload,
} = require('../src/models/application.model');
const { validateProfilePayload } = require('../src/models/profile.model');
const {
  normalizeEmail,
  normalizeSalary,
  normalizeSkills,
} = require('../src/utils/validation');

const tests = [
  () => {
    assert.equal(
      validateAuthPayload({ fullName: 'A', email: 'bad', password: '123456', role: 'admin' }),
      'A valid email is required.'
    );
    assert.equal(
      validateAuthPayload({ fullName: 'A', email: 'a@example.com', password: '123', role: 'admin' }),
      'password must be at least 6 characters.'
    );
  },
  () => {
    assert.equal(
      validateCompanyPayload({ name: 'Demo', website: 'ftp://example.com', location: 'Delhi' }),
      'website must be a valid http or https URL.'
    );
    assert.equal(
      validateCompanyPayload({ name: 'Demo', website: 'https://example.com', location: 'Delhi' }),
      null
    );
  },
  () => {
    assert.equal(
      validateJobPayload({
        title: 'Role',
        companyId: '507f1f77bcf86cd799439011',
        location: 'Remote',
        employmentType: 'temporary',
        description: 'Good role',
      }),
      'Invalid employmentType supplied.'
    );

    assert.equal(
      validateJobPayload({
        title: 'Role',
        companyId: '507f1f77bcf86cd799439011',
        location: 'Remote',
        employmentType: 'full-time',
        description: 'Good role',
        salaryMin: 100,
        salaryMax: 50,
      }),
      'salaryMin cannot be greater than salaryMax.'
    );
  },
  () => {
    assert.equal(validateApplyPayload({ jobId: '   ' }), 'jobId is required.');
    assert.equal(
      validateApplicationStatusPayload({ applicationId: '123', status: 'pending' }),
      'Invalid application status supplied.'
    );
  },
  () => {
    assert.equal(
      validateProfilePayload({ skills: ['SEO', ''], experience: '', resumeUrl: '' }),
      'skills cannot contain empty values.'
    );
    assert.equal(
      validateProfilePayload({ skills: ['SEO'], experience: '2 years', resumeUrl: 'notaurl' }),
      'resumeUrl must be a valid http or https URL.'
    );
  },
  () => {
    assert.equal(normalizeEmail('  USER@Example.COM '), 'user@example.com');
    assert.equal(normalizeSalary('1200'), 1200);
    assert.equal(Number.isNaN(normalizeSalary('bad')), true);
    assert.deepEqual(normalizeSkills([' SEO ', 'SEO', 'CRM', '']), ['SEO', 'CRM']);
  },
];

let passed = 0;

for (const runTest of tests) {
  runTest();
  passed += 1;
}

console.log(`Passed ${passed} validation tests.`);
