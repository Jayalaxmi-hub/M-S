export function RoleBadge({ role }) {
  const labelMap = {
    job_seeker: "Job Seeker",
    recruiter: "Recruiter",
    admin: "Admin",
  };

  return <span className="role-badge">{labelMap[role] || role}</span>;
}
