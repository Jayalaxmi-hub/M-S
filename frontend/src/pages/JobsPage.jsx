import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export function JobsPage() {
  const { auth } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const data = await apiRequest("/jobs");
        setJobs(data.jobs || []);
      } catch (err) {
        setError(err.message);
      }
    };

    loadJobs();
  }, []);

  const applyToJob = async (jobId) => {
    try {
      setError("");
      setMessage("Submitting application...");
      await apiRequest("/applications", {
        method: "POST",
        token: auth.token,
        body: JSON.stringify({ jobId }),
      });
      setMessage("Application submitted.");
    } catch (err) {
      setError(err.message);
      setMessage("");
    }
  };

  return (
    <section className="page">
      <div className="section-header">
        <p className="eyebrow">Open roles</p>
        <h2>Marketing and sales opportunities</h2>
        <p className="section-copy">
          Browse focused openings across growth, brand, demand generation, partnerships, and revenue teams.
        </p>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {message ? <p className="hint-text">{message}</p> : null}
      <div className="job-grid">
        {jobs.length === 0 ? (
          <article className="info-card">
            <h3>No jobs yet</h3>
            <p>Recruiters can publish the first role from the recruiter dashboard after creating a company.</p>
          </article>
        ) : (
          jobs.map((job) => (
            <article className="job-card" key={job.id}>
              <div className="job-card-top">
                <div>
                  <p className="job-company">{job.company_name}</p>
                  <h3>{job.title}</h3>
                </div>
                <span className="role-badge">{job.employment_type}</span>
              </div>
              <div className="job-meta">
                <span>{job.location}</span>
                <span>
                  {job.salary_min || job.salary_max
                    ? `Salary: ${job.salary_min || "-"} - ${job.salary_max || "-"}`
                    : "Salary not specified"}
                </span>
              </div>
              <p className="job-description">{job.description}</p>
              {auth.user?.role === "job_seeker" ? (
                <button className="primary-button" type="button" onClick={() => applyToJob(job.id)}>
                  Apply now
                </button>
              ) : null}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
