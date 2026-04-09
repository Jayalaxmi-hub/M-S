import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

const employmentTypes = ["full-time", "part-time", "contract", "internship", "remote"];
const applicationStatuses = ["applied", "reviewing", "shortlisted", "rejected", "hired"];

const initialCompany = {
  name: "",
  website: "",
  description: "",
  location: "",
};

const initialJob = {
  title: "",
  companyId: "",
  location: "",
  employmentType: employmentTypes[0],
  description: "",
  salaryMin: "",
  salaryMax: "",
};

export function RecruiterDashboardPage() {
  const { auth } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [companyForm, setCompanyForm] = useState(initialCompany);
  const [jobForm, setJobForm] = useState(initialJob);
  const [applicationStatusesById, setApplicationStatusesById] = useState({});
  const [updatingApplicationId, setUpdatingApplicationId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    const [companiesData, applicationsData] = await Promise.all([
      apiRequest("/companies"),
      apiRequest("/applications/recruiter", { token: auth.token }),
    ]);

    setCompanies(companiesData.companies || []);
    const nextApplications = applicationsData.applications || [];
    setApplications(nextApplications);
    setApplicationStatusesById(
      Object.fromEntries(
        nextApplications.map((application) => [application.id, application.status || applicationStatuses[0]])
      )
    );
  };

  useEffect(() => {
    loadData().catch((err) => setError(err.message));
  }, [auth.token]);

  const createCompany = async (event) => {
    event.preventDefault();
    try {
      setError("");
      setMessage("Creating company...");
      const data = await apiRequest("/companies", {
        method: "POST",
        token: auth.token,
        body: JSON.stringify(companyForm),
      });
      setCompanies((current) => [data.company, ...current]);
      setJobForm((current) => ({ ...current, companyId: data.company.id }));
      setCompanyForm(initialCompany);
      setMessage("Company created.");
    } catch (err) {
      setError(err.message);
      setMessage("");
    }
  };

  const createJob = async (event) => {
    event.preventDefault();
    try {
      setError("");
      setMessage("Publishing job...");
      await apiRequest("/jobs", {
        method: "POST",
        token: auth.token,
        body: JSON.stringify(jobForm),
      });
      setJobForm(initialJob);
      setMessage("Job published.");
      await loadData();
    } catch (err) {
      setError(err.message);
      setMessage("");
    }
  };

  const updateApplicationStatus = async (applicationId) => {
    try {
      setError("");
      setMessage("Updating candidate status...");
      setUpdatingApplicationId(applicationId);
      const data = await apiRequest("/applications/status", {
        method: "PUT",
        token: auth.token,
        body: JSON.stringify({
          applicationId,
          status: applicationStatusesById[applicationId],
        }),
      });
      setApplications((current) =>
        current.map((application) =>
          application.id === applicationId ? { ...application, status: data.application.status } : application
        )
      );
      setMessage("Candidate status updated.");
    } catch (err) {
      setError(err.message);
      setMessage("");
    } finally {
      setUpdatingApplicationId("");
    }
  };

  return (
    <section className="page dashboard-stack">
      <div className="section-header">
        <p className="eyebrow">Recruiter</p>
        <h2>Companies, jobs, and candidates</h2>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {message ? <p className="hint-text">{message}</p> : null}
      <div className="grid-two split-grid">
        <form className="form-card" onSubmit={createCompany}>
          <h3>Create company</h3>
          <label>
            <span>Name</span>
            <input value={companyForm.name} onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })} required />
          </label>
          <label>
            <span>Website</span>
            <input value={companyForm.website} onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })} />
          </label>
          <label>
            <span>Location</span>
            <input value={companyForm.location} onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })} required />
          </label>
          <label>
            <span>Description</span>
            <textarea rows="4" value={companyForm.description} onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })} />
          </label>
          <button className="primary-button" type="submit">Save company</button>
        </form>
        <form className="form-card" onSubmit={createJob}>
          <h3>Post a job</h3>
          <label>
            <span>Title</span>
            <input value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} required />
          </label>
          <label>
            <span>Company</span>
            <select value={jobForm.companyId} onChange={(e) => setJobForm({ ...jobForm, companyId: e.target.value })} required>
              <option value="">Select company</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>{company.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Location</span>
            <input value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} required />
          </label>
          <label>
            <span>Employment type</span>
            <select
              value={jobForm.employmentType}
              onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })}
              required
            >
              {employmentTypes.map((employmentType) => (
                <option key={employmentType} value={employmentType}>
                  {employmentType}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Description</span>
            <textarea rows="4" value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} required />
          </label>
          <div className="inline-fields">
            <label>
              <span>Salary min</span>
              <input type="number" value={jobForm.salaryMin} onChange={(e) => setJobForm({ ...jobForm, salaryMin: e.target.value })} />
            </label>
            <label>
              <span>Salary max</span>
              <input type="number" value={jobForm.salaryMax} onChange={(e) => setJobForm({ ...jobForm, salaryMax: e.target.value })} />
            </label>
          </div>
          <button className="primary-button" type="submit">Publish job</button>
        </form>
      </div>
      <div className="panel-card">
        <h3>Recent applicants</h3>
        <div className="stack-list">
          {applications.length === 0 ? (
            <p className="hint-text">No applications yet.</p>
          ) : (
            applications.map((application) => (
              <article className="info-card compact" key={application.id}>
                <h4>{application.title}</h4>
                <p>{application.full_name}</p>
                <p>{application.email}</p>
                <p>Status: {application.status}</p>
                <div className="inline-fields status-action-row">
                  <label>
                    <span>Change status</span>
                    <select
                      value={applicationStatusesById[application.id] || application.status}
                      onChange={(event) =>
                        setApplicationStatusesById((current) => ({
                          ...current,
                          [application.id]: event.target.value,
                        }))
                      }
                    >
                      {applicationStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="secondary-button"
                    type="button"
                    disabled={updatingApplicationId === application.id}
                    onClick={() => updateApplicationStatus(application.id)}
                  >
                    {updatingApplicationId === application.id ? "Saving..." : "Update"}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
