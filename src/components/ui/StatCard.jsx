export default function StatCard({
  icon: Icon,
  label,
  value,
  meta,
  accent = "#5a5bd6",
  soft = "#eeeeff",
}) {
  return (
    <div
      className="stat-card"
      style={{ "--stat-accent": accent, "--stat-soft": soft }}
    >
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon">
          <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>
      <div className="stat-value">{value}</div>
      <p className="stat-meta">{meta}</p>
    </div>
  );
}
