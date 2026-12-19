import ScoreRing from "./ScoreRing.jsx";
import { downloadReport } from "../report.js";

export function reportText(r) {
  return [`TRUTHSCAN analysis`, `Result: ${r.label}`, `Credibility estimate: ${r.score ?? "N/A"}${r.score != null ? "%" : ""}`, `Mode: ${r.mode}`,
    ``, r.explanation, ``, ...r.indicators.map((i) => `- ${i.category}: ${i.detail}`), ``, `Suggestions:`, ...r.suggestions.map((s) => `- ${s}`), ``, r.disclaimer].join("\n");
}

export default function ResultPanel({ result, notify }) {
  const copy = async () => {
    try { await navigator.clipboard.writeText(reportText(result)); notify("Analysis copied to clipboard.", "ok"); }
    catch { notify("Copy failed. Select the text and copy it manually.", "error"); }
  };
  const t = result.top_terms || {};
  return (
    <section className="result card" aria-live="polite">
      {result.mode === "demo" && <p className="banner">Demo mode: no real trained model is active, so this result is not a meaningful credibility estimate. See the README to train one.</p>}
      <div className="result-top">
        <ScoreRing score={result.score} label={result.label} />
        <div>
          <h2>{result.label}</h2>
          <p>{result.explanation}</p>
          {result.confidence != null && <p className="muted">Model confidence: {result.confidence}%</p>}
          <div className="row">
            <button className="btn small" onClick={copy}>Copy results</button>
            <button className="btn small ghost" onClick={() => downloadReport(result, reportText(result))}>Download PDF</button>
          </div>
        </div>
      </div>
      <h3>Detailed analysis</h3>
      <p className="muted">Writing-style indicators are simple checks shown for context. They are separate from the model's prediction.</p>
      <ul className="indicators">
        {result.indicators.map((i) => (
          <li key={i.category} className={i.level}><strong>{i.category}</strong><span>{i.detail}</span></li>
        ))}
      </ul>
      {(t.toward_misleading?.length > 0 || t.toward_reliable?.length > 0) && (
        <>
          <h3>Words that influenced the model</h3>
          <p>Pushing toward misleading: {t.toward_misleading?.join(", ") || "none"}. Pushing toward reliable: {t.toward_reliable?.join(", ") || "none"}.</p>
        </>
      )}
      <h3>What to do next</h3>
      <ul>{result.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
      <p className="note">{result.disclaimer}</p>
    </section>
  );
}
