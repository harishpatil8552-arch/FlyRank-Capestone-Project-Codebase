export default function StatCard({ label, value, detail, icon: Icon, tone = "teal" }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-${tone}`}>
        <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
      </div>
      <div className="stat-content">
        <p>{label}</p>
        <div className="stat-value">{value}</div>
        <span>{detail}</span>
      </div>
    </article>
  );
}
