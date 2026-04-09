import { Link } from "react-router-dom";

const highlights = [
  {
    title: "Curated talent flow",
    description:
      "A simpler pipeline for sales and marketing teams without the noise of broad job boards.",
  },
  {
    title: "Role-aware experience",
    description:
      "Job seekers, recruiters, and admins each get their own focused dashboard and actions.",
  },
  {
    title: "Fast hiring loop",
    description:
      "Post roles, review applicants, and track platform activity in one place.",
  },
];

export function HomePage() {
  return (
    <section className="page hero-page">
      <div className="hero-layout">
        <div className="hero-card">
          <p className="eyebrow">Marketing and Sales only</p>
          <h1>Hire sharper for commercial teams.</h1>
          <p className="lead">
            A focused hiring portal for job seekers, recruiters, and admins
            managing niche commercial hiring in one polished workflow.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" to="/register">
              Create account
            </Link>
            <Link className="secondary-button" to="/jobs">
              Browse jobs
            </Link>
          </div>
          <div className="hero-metrics">
            <article>
              <strong>3</strong>
              <span>User roles</span>
            </article>
            <article>
              <strong>1</strong>
              <span>Focused domain</span>
            </article>
            <article>
              <strong>24/7</strong>
              <span>Hiring visibility</span>
            </article>
          </div>
        </div>
        <div className="hero-side-panel">
          <p className="eyebrow">Platform fit</p>
          <h3>Designed for niche recruiting teams</h3>
          <ul className="feature-list">
            <li>Dedicated dashboards by role</li>
            <li>Jobs, applications, and platform oversight</li>
            <li>Clean onboarding flow for new users</li>
          </ul>
        </div>
      </div>
      <div className="grid-two card-grid">
        {highlights.map((item) => (
          <article className="info-card" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
