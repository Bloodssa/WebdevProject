export default function StatCard({ label, value, sub = "" }) {
  return `
    <article class="stat-card">
      <span class="stat-card-label">${label}</span>
      <strong class="stat-card-value">${value}</strong>
      ${sub ? `<span class="stat-card-sub">${sub}</span>` : ""}
    </article>`;
}
