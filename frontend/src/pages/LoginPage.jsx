import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const navigate = useNavigate();
  const { login, loading, auth } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      const data = await login(form);
      navigate(`/dashboard/${data.user.role.replace("_", "-")}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="page form-page">
      <div className="auth-layout">
        <div className="auth-copy-panel">
          <p className="eyebrow">Welcome back</p>
          <h2>Step back into your hiring workflow.</h2>
          <p className="section-copy">
            Sign in to continue tracking applications, posting roles, or monitoring platform activity.
          </p>
        </div>
        <form className="form-card" onSubmit={handleSubmit}>
          <p className="eyebrow">Account access</p>
          <h2>Login</h2>
          <label>
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
          </label>
          {error ? <p className="error-text">{error}</p> : null}
          {auth.user ? <p className="hint-text">Logged in as {auth.user.email}</p> : null}
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>
      </div>
    </section>
  );
}
