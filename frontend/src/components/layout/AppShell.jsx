import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const roleDashboards = {
  job_seeker: "/dashboard/job-seeker",
  recruiter: "/dashboard/recruiter",
  admin: "/dashboard/admin",
};

export function AppShell({ children }) {
  const { auth, logout, isAuthenticated } = useAuth();
  const dashboardLink = auth.user ? roleDashboards[auth.user.role] : "/";

  return (
    <div className="app-shell">
      <div className="background-orb background-orb-one" />
      <div className="background-orb background-orb-two" />
      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" to="/">
            <span className="brand-mark">M&S</span>
            <span className="brand-copy">
              <strong>Hiring Platform</strong>
              <span>Focused hiring for marketing and sales teams</span>
            </span>
          </Link>
        <nav className="nav-links">
          <NavLink to="/jobs">Jobs</NavLink>
          {isAuthenticated ? <NavLink to={dashboardLink}>Dashboard</NavLink> : null}
          {!isAuthenticated ? <NavLink to="/login">Login</NavLink> : null}
          {!isAuthenticated ? <NavLink to="/register">Register</NavLink> : null}
          {isAuthenticated ? (
            <button className="nav-button" type="button" onClick={logout}>
              Logout
            </button>
          ) : null}
        </nav>
        </div>
      </header>
      <main className="page-frame">{children}</main>
      <footer className="site-footer">
        <p>M&S Hiring Platform</p>
        <p>Built for focused recruiting, cleaner pipelines, and role-based access.</p>
      </footer>
    </div>
  );
}
