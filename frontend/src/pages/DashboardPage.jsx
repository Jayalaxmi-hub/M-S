import { RoleBadge } from "../components/ui/RoleBadge";
import { useAuth } from "../context/AuthContext";

export function DashboardPage({ title, description, items }) {
  const { auth } = useAuth();

  return (
    <section className="page">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h2>{title}</h2>
          <p className="lead small">{description}</p>
        </div>
        {auth.user ? <RoleBadge role={auth.user.role} /> : null}
      </div>
      <div className="grid-two">
        {items.map((item) => (
          <article className="info-card" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
