import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export function JobSeekerDashboardPage() {
  const { auth } = useAuth();
  const [profile, setProfile] = useState({ skills: [], experience: "", resumeUrl: "" });
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profileData, applicationData] = await Promise.all([
          apiRequest("/profiles/me", { token: auth.token }),
          apiRequest("/applications/me", { token: auth.token }),
        ]);

        if (profileData.profile) {
          setProfile({
            skills: profileData.profile.skills || [],
            experience: profileData.profile.experience || "",
            resumeUrl: profileData.profile.resume_url || "",
          });
        }

        setApplications(applicationData.applications || []);
      } catch (err) {
        setError(err.message);
      }
    };

    loadData();
  }, [auth.token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      setStatus("Saving profile...");
      await apiRequest("/profiles/me", {
        method: "PUT",
        token: auth.token,
        body: JSON.stringify(profile),
      });
      setStatus("Profile saved.");
    } catch (err) {
      setError(err.message);
      setStatus("");
    }
  };

  return (
    <section className="page dashboard-stack">
      <div className="section-header">
        <p className="eyebrow">Job seeker</p>
        <h2>Profile and applications</h2>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {status ? <p className="hint-text">{status}</p> : null}
      <div className="grid-two split-grid">
        <form className="form-card" onSubmit={handleSubmit}>
          <h3>My profile</h3>
          <label>
            <span>Skills</span>
            <input
              type="text"
              value={profile.skills.join(", ")}
              onChange={(event) =>
                setProfile({
                  ...profile,
                  skills: event.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                })
              }
              placeholder="SEO, Lead generation, CRM"
            />
          </label>
          <label>
            <span>Experience</span>
            <textarea
              rows="5"
              value={profile.experience}
              onChange={(event) => setProfile({ ...profile, experience: event.target.value })}
              placeholder="Summarize your experience in marketing and sales."
            />
          </label>
          <label>
            <span>Resume URL</span>
            <input
              type="url"
              value={profile.resumeUrl}
              onChange={(event) => setProfile({ ...profile, resumeUrl: event.target.value })}
              placeholder="https://example.com/resume.pdf"
            />
          </label>
          <button className="primary-button" type="submit">
            Save profile
          </button>
        </form>
        <div className="panel-card">
          <h3>My applications</h3>
          <div className="stack-list">
            {applications.length === 0 ? (
              <p className="hint-text">No applications yet. Apply from the jobs page.</p>
            ) : (
              applications.map((application) => (
                <article className="info-card compact" key={application.id}>
                  <h4>{application.title}</h4>
                  <p>{application.company_name}</p>
                  <p>{application.location}</p>
                  <p>Status: {application.status}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
