import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export function AdminDashboardPage() {
  const { auth } = useAuth();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/admin/overview", { token: auth.token })
      .then(setOverview)
      .catch((err) => setError(err.message));
  }, [auth.token]);

  return (
    <section className="page dashboard-stack">
      <div className="section-header">
        <p className="eyebrow">Admin</p>
        <h2>Platform overview</h2>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {overview ? (
        <>
          <div className="stats-grid">
            {Object.entries(overview.metrics || {}).map(([key, value]) => (
              <article className="info-card compact" key={key}>
                <h3>{key}</h3>
                <p className="stat-number">{value}</p>
              </article>
            ))}
          </div>
          <div className="grid-two split-grid">
            <div className="panel-card">
              <h3>Users</h3>
              <div className="stack-list">
                {overview.users?.map((user) => (
                  <article className="info-card compact" key={user.id}>
                    <h4>{user.full_name}</h4>
                    <p>{user.email}</p>
                    <p>{user.role}</p>
                  </article>
                ))}
              </div>
            </div>
            <div className="panel-card">
              <h3>Companies</h3>
              <div className="stack-list">
                {overview.companies?.map((company) => (
                  <article className="info-card compact" key={company.id}>
                    <h4>{company.name}</h4>
                    <p>{company.location}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
          <div className="grid-two split-grid">
            <div className="panel-card">
              <h3>Jobs</h3>
              <div className="stack-list">
                {overview.jobs?.length ? (
                  overview.jobs.map((job) => (
                    <article className="info-card compact" key={job.id}>
                      <h4>{job.title}</h4>
                      <p>{job.company_name}</p>
                      <p>{job.location}</p>
                      <p>{job.employment_type}</p>
                    </article>
                  ))
                ) : (
                  <p className="hint-text">No jobs have been posted yet.</p>
                )}
              </div>
            </div>
            <div className="panel-card">
              <h3>Applications</h3>
              <div className="stack-list">
                {overview.applications?.length ? (
                  overview.applications.map((application) => (
                    <article className="info-card compact" key={application.id}>
                      <h4>{application.title}</h4>
                      <p>{application.full_name}</p>
                      <p>{application.company_name}</p>
                      <p>Status: {application.status}</p>
                    </article>
                  ))
                ) : (
                  <p className="hint-text">No applications have been submitted yet.</p>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <p className="hint-text">Loading overview...</p>
      )}
    </section>
  );
}
