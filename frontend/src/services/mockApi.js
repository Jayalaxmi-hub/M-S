const MOCK_DB_KEY = "ms_hiring_platform_mock_db";
const MOCK_TOKEN_PREFIX = "mock-token:";
const APPLICATION_STATUSES = ["applied", "reviewing", "shortlisted", "rejected", "hired"];

const createId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const now = () => new Date().toISOString();

const normalizeString = (value) => (typeof value === "string" ? value.trim() : "");
const normalizeEmail = (value) => normalizeString(value).toLowerCase();
const normalizeSalary = (value) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : NaN;
};

const createDefaultDb = () => {
  const recruiterId = createId();
  const jobSeekerId = createId();
  const adminId = createId();
  const companyId = createId();
  const jobId = createId();
  const applicationId = createId();
  const timestamp = now();

  return {
    users: [
      {
        id: recruiterId,
        full_name: "Recruiter Demo",
        email: "recruiter@example.com",
        password: "Recruiter123",
        role: "recruiter",
        created_at: timestamp,
      },
      {
        id: jobSeekerId,
        full_name: "Job Seeker Demo",
        email: "jobseeker@example.com",
        password: "JobSeeker123",
        role: "job_seeker",
        created_at: timestamp,
      },
      {
        id: adminId,
        full_name: "Admin Demo",
        email: "admin@example.com",
        password: "Admin123",
        role: "admin",
        created_at: timestamp,
      },
    ],
    profiles: [
      {
        id: createId(),
        user_id: jobSeekerId,
        skills: ["SEO", "CRM", "Lead Generation"],
        experience: "3 years in marketing operations and inside sales.",
        resume_url: "https://example.com/resume/jobseeker",
        created_at: timestamp,
        updated_at: timestamp,
      },
    ],
    companies: [
      {
        id: companyId,
        name: "M&S Demo Company",
        website: "https://example.com",
        description: "Demo company for local development and QA.",
        location: "Bengaluru",
        created_by: recruiterId,
        created_at: timestamp,
      },
    ],
    jobs: [
      {
        id: jobId,
        title: "Senior Marketing Manager",
        company_id: companyId,
        location: "Bengaluru",
        employment_type: "full-time",
        description: "Lead growth campaigns, funnel optimization, and recruiter collaboration.",
        salary_min: 1200000,
        salary_max: 1800000,
        created_by: recruiterId,
        created_at: timestamp,
      },
    ],
    applications: [
      {
        id: applicationId,
        job_id: jobId,
        user_id: jobSeekerId,
        status: "applied",
        created_at: timestamp,
      },
    ],
  };
};

const loadDb = () => {
  const raw = localStorage.getItem(MOCK_DB_KEY);

  if (!raw) {
    const seeded = createDefaultDb();
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    const seeded = createDefaultDb();
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
};

const saveDb = (db) => {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
};

const sanitizeUser = (user) => ({
  id: user.id,
  fullName: user.full_name,
  email: user.email,
  role: user.role,
  createdAt: user.created_at,
});

const createAuthResponse = (user) => ({
  success: true,
  token: `${MOCK_TOKEN_PREFIX}${user.id}`,
  user: sanitizeUser(user),
});

const getUserFromToken = (db, token) => {
  if (!token || !String(token).startsWith(MOCK_TOKEN_PREFIX)) {
    throw new Error("Authentication token is missing.");
  }

  const userId = String(token).slice(MOCK_TOKEN_PREFIX.length);
  const user = db.users.find((entry) => entry.id === userId);

  if (!user) {
    throw new Error("Invalid or expired token.");
  }

  return user;
};

const requireRole = (user, allowedRoles) => {
  if (!allowedRoles.includes(user.role)) {
    throw new Error("You do not have access to this resource.");
  }
};

const parseBody = (body) => {
  if (!body) {
    return {};
  }

  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch (error) {
      return {};
    }
  }

  return body;
};

const mapJob = (job, db) => {
  const company = db.companies.find((entry) => entry.id === job.company_id);

  return {
    id: job.id,
    title: job.title,
    location: job.location,
    employment_type: job.employment_type,
    description: job.description,
    salary_min: job.salary_min,
    salary_max: job.salary_max,
    created_at: job.created_at,
    created_by: job.created_by,
    company_id: job.company_id,
    company_name: company?.name || "Unknown company",
    company_website: company?.website || "",
  };
};

const mapRecruiterApplication = (application, db) => {
  const user = db.users.find((entry) => entry.id === application.user_id);
  const job = db.jobs.find((entry) => entry.id === application.job_id);
  const company = db.companies.find((entry) => entry.id === job?.company_id);

  return {
    id: application.id,
    status: application.status,
    title: job?.title || "Unknown role",
    full_name: user?.full_name || "Unknown candidate",
    email: user?.email || "",
    company_name: company?.name || "Unknown company",
  };
};

const mapJobSeekerApplication = (application, db) => {
  const job = db.jobs.find((entry) => entry.id === application.job_id);
  const company = db.companies.find((entry) => entry.id === job?.company_id);

  return {
    id: application.id,
    status: application.status,
    title: job?.title || "Unknown role",
    location: job?.location || "",
    company_name: company?.name || "Unknown company",
  };
};

const handleRegister = (db, body) => {
  const fullName = normalizeString(body.fullName);
  const email = normalizeEmail(body.email);
  const password = normalizeString(body.password);
  const role = normalizeString(body.role);

  if (!fullName || !email || !password || !role) {
    throw new Error("fullName, email, password, and role are required.");
  }

  if (password.length < 6) {
    throw new Error("password must be at least 6 characters.");
  }

  if (db.users.some((user) => user.email === email)) {
    throw new Error("An account with this email already exists.");
  }

  const user = {
    id: createId(),
    full_name: fullName,
    email,
    password,
    role,
    created_at: now(),
  };

  db.users.unshift(user);

  if (role === "job_seeker") {
    db.profiles.unshift({
      id: createId(),
      user_id: user.id,
      skills: [],
      experience: "",
      resume_url: "",
      created_at: now(),
      updated_at: now(),
    });
  }

  saveDb(db);
  return createAuthResponse(user);
};

const handleLogin = (db, body) => {
  const email = normalizeEmail(body.email);
  const password = normalizeString(body.password);
  const user = db.users.find((entry) => entry.email === email);

  if (!user || user.password !== password) {
    throw new Error("Invalid email or password.");
  }

  return createAuthResponse(user);
};

const handleCreateCompany = (db, token, body) => {
  const user = getUserFromToken(db, token);
  requireRole(user, ["recruiter", "admin"]);

  const name = normalizeString(body.name);
  const website = normalizeString(body.website);
  const description = normalizeString(body.description);
  const location = normalizeString(body.location);

  if (!name || !location) {
    throw new Error("name and location are required.");
  }

  if (db.companies.some((company) => company.name.toLowerCase() === name.toLowerCase())) {
    throw new Error("A company with this name already exists.");
  }

  const company = {
    id: createId(),
    name,
    website,
    description,
    location,
    created_by: user.id,
    created_at: now(),
  };

  db.companies.unshift(company);
  saveDb(db);

  return {
    success: true,
    company,
  };
};

const handleCreateJob = (db, token, body) => {
  const user = getUserFromToken(db, token);
  requireRole(user, ["recruiter", "admin"]);

  const title = normalizeString(body.title);
  const companyId = normalizeString(body.companyId);
  const location = normalizeString(body.location);
  const employmentType = normalizeString(body.employmentType);
  const description = normalizeString(body.description);
  const salaryMin = normalizeSalary(body.salaryMin);
  const salaryMax = normalizeSalary(body.salaryMax);

  if (!title || !companyId || !location || !employmentType || !description) {
    throw new Error("title, companyId, location, employmentType, and description are required.");
  }

  if (Number.isNaN(salaryMin) || Number.isNaN(salaryMax)) {
    throw new Error("salaryMin and salaryMax must be valid numbers when provided.");
  }

  if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) {
    throw new Error("salaryMin cannot be greater than salaryMax.");
  }

  const company = db.companies.find((entry) => entry.id === companyId);

  if (!company) {
    throw new Error("Company not found.");
  }

  const job = {
    id: createId(),
    title,
    company_id: companyId,
    location,
    employment_type: employmentType,
    description,
    salary_min: salaryMin,
    salary_max: salaryMax,
    created_by: user.id,
    created_at: now(),
  };

  db.jobs.unshift(job);
  saveDb(db);

  return {
    success: true,
    job: mapJob(job, db),
  };
};

const handleCreateApplication = (db, token, body) => {
  const user = getUserFromToken(db, token);
  requireRole(user, ["job_seeker"]);

  const jobId = normalizeString(body.jobId);

  if (!jobId) {
    throw new Error("jobId is required.");
  }

  if (!db.jobs.some((job) => job.id === jobId)) {
    throw new Error("Job not found.");
  }

  if (db.applications.some((application) => application.job_id === jobId && application.user_id === user.id)) {
    throw new Error("You have already applied to this job.");
  }

  db.applications.unshift({
    id: createId(),
    job_id: jobId,
    user_id: user.id,
    status: "applied",
    created_at: now(),
  });

  saveDb(db);
  return { success: true };
};

const handleUpdateApplicationStatus = (db, token, body) => {
  const user = getUserFromToken(db, token);
  requireRole(user, ["recruiter", "admin"]);

  const applicationId = normalizeString(body.applicationId);
  const status = normalizeString(body.status);
  const application = db.applications.find((entry) => entry.id === applicationId);

  if (!application) {
    throw new Error("Application not found.");
  }

  if (!APPLICATION_STATUSES.includes(status)) {
    throw new Error("Invalid application status supplied.");
  }

  application.status = status;
  saveDb(db);

  return {
    success: true,
    application: {
      id: application.id,
      status: application.status,
    },
  };
};

const handleGetProfile = (db, token) => {
  const user = getUserFromToken(db, token);
  let profile = db.profiles.find((entry) => entry.user_id === user.id);

  if (!profile) {
    profile = {
      id: createId(),
      user_id: user.id,
      skills: [],
      experience: "",
      resume_url: "",
      created_at: now(),
      updated_at: now(),
    };
    db.profiles.unshift(profile);
    saveDb(db);
  }

  return {
    success: true,
    profile,
  };
};

const handleUpdateProfile = (db, token, body) => {
  const user = getUserFromToken(db, token);
  let profile = db.profiles.find((entry) => entry.user_id === user.id);

  if (!profile) {
    profile = {
      id: createId(),
      user_id: user.id,
      skills: [],
      experience: "",
      resume_url: "",
      created_at: now(),
      updated_at: now(),
    };
    db.profiles.unshift(profile);
  }

  profile.skills = Array.isArray(body.skills) ? body.skills.map((item) => normalizeString(item)).filter(Boolean) : [];
  profile.experience = normalizeString(body.experience);
  profile.resume_url = normalizeString(body.resumeUrl);
  profile.updated_at = now();
  saveDb(db);

  return {
    success: true,
    profile,
  };
};

const handleAdminOverview = (db, token) => {
  const user = getUserFromToken(db, token);
  requireRole(user, ["admin"]);

  return {
    success: true,
    metrics: {
      users: db.users.length,
      companies: db.companies.length,
      jobs: db.jobs.length,
      applications: db.applications.length,
      recruiters: db.users.filter((entry) => entry.role === "recruiter").length,
      jobSeekers: db.users.filter((entry) => entry.role === "job_seeker").length,
    },
    users: db.users.map((entry) => ({
      id: entry.id,
      full_name: entry.full_name,
      email: entry.email,
      role: entry.role,
    })),
    companies: db.companies,
    jobs: db.jobs.map((job) => mapJob(job, db)),
    applications: db.applications.map((application) => mapRecruiterApplication(application, db)),
  };
};

export const mockApiRequest = async (path, options = {}) => {
  const db = loadDb();
  const method = String(options.method || "GET").toUpperCase();
  const body = parseBody(options.body);
  const token = options.token;

  if (path === "/auth/register" && method === "POST") {
    return handleRegister(db, body);
  }

  if (path === "/auth/login" && method === "POST") {
    return handleLogin(db, body);
  }

  if (path === "/companies" && method === "GET") {
    return { success: true, companies: db.companies };
  }

  if (path === "/companies" && method === "POST") {
    return handleCreateCompany(db, token, body);
  }

  if (path === "/jobs" && method === "GET") {
    return { success: true, jobs: db.jobs.map((job) => mapJob(job, db)) };
  }

  if (path === "/jobs" && method === "POST") {
    return handleCreateJob(db, token, body);
  }

  if (path === "/applications" && method === "POST") {
    return handleCreateApplication(db, token, body);
  }

  if (path === "/applications/recruiter" && method === "GET") {
    const user = getUserFromToken(db, token);
    requireRole(user, ["recruiter", "admin"]);

    const recruiterJobs = user.role === "admin" ? db.jobs : db.jobs.filter((job) => job.created_by === user.id);
    const recruiterJobIds = new Set(recruiterJobs.map((job) => job.id));

    return {
      success: true,
      applications: db.applications
        .filter((application) => recruiterJobIds.has(application.job_id))
        .map((application) => mapRecruiterApplication(application, db)),
    };
  }

  if (path === "/applications/status" && method === "PUT") {
    return handleUpdateApplicationStatus(db, token, body);
  }

  if (path === "/applications/me" && method === "GET") {
    const user = getUserFromToken(db, token);

    return {
      success: true,
      applications: db.applications
        .filter((application) => application.user_id === user.id)
        .map((application) => mapJobSeekerApplication(application, db)),
    };
  }

  if (path === "/profiles/me" && method === "GET") {
    return handleGetProfile(db, token);
  }

  if (path === "/profiles/me" && method === "PUT") {
    return handleUpdateProfile(db, token, body);
  }

  if (path === "/admin/overview" && method === "GET") {
    return handleAdminOverview(db, token);
  }

  throw new Error("This action is unavailable while the backend is offline.");
};
