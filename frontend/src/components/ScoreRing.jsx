export default function ScoreRing({ score, label }) {
  const r = 52, c = 2 * Math.PI * r, has = score !== null && score !== undefined;
  const color = !has ? "var(--muted)" : score >= 65 ? "var(--ok)" : score <= 35 ? "var(--bad)" : "var(--mid)";
  return (
    <figure className="ring" aria-label={has ? `Credibility score ${score} percent` : "No score available"}>
      <svg viewBox="0 0 120 120" width="160" height="160" role="img" aria-hidden="true">
        <circle cx="60" cy="60" r={r} className="ring-bg" />
        {has && <circle cx="60" cy="60" r={r} className="ring-fg" stroke={color} strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform="rotate(-90 60 60)" />}
        <text x="60" y="66" textAnchor="middle" className="ring-text">{has ? `${score}%` : "N/A"}</text>
      </svg>
      <figcaption style={{ color }}>{label}</figcaption>
    </figure>
  );
}
