import { useEffect, useState } from "react";
import { analyze, getSamples } from "../api.js";
import ResultPanel from "../components/ResultPanel.jsx";
const MAX = 10000;

export default function Analyze({ notify }) {
  const [text, setText] = useState("");
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => { getSamples().then(setSamples).catch(() => {}); }, []);

  const run = async () => {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    if (words < 5) { setError("Enter at least 5 words so there is something to analyse."); return; }
    if (text.length > MAX) { setError(`Text is too long. The limit is ${MAX.toLocaleString()} characters.`); return; }
    setError(""); setLoading(true); setResult(null);
    try { setResult(await analyze(text)); notify("Analysis complete.", "ok"); }
    catch (e) { setError(e.message); notify(e.message, "error"); }
    finally { setLoading(false); }
  };

  return (
    <section className="section narrow">
      <h1>News analysis</h1>
      <p className="lead">Paste text and get an estimate of how reliable its wording looks. It is not a fact check.</p>
      <div className="card">
        <label htmlFor="news">News article or headline</label>
        <textarea id="news" rows="9" value={text} maxLength={MAX + 500} placeholder="Paste your news article or headline here..."
          onChange={(e) => { setText(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby="count err" />
        <div className="row between">
          <span id="count" className={text.length > MAX ? "bad-text" : "muted"}>{text.length.toLocaleString()} / {MAX.toLocaleString()}</span>
          <span className="row">
            <button className="btn ghost small" onClick={() => { setText(""); setResult(null); setError(""); }} disabled={!text}>Clear</button>
            <button className="btn" onClick={run} disabled={loading}>{loading ? "Analyzing..." : "Analyze News"}</button>
          </span>
        </div>
        {error && <p id="err" className="error" role="alert">{error}</p>}
        <div className="row wrap"><span className="muted">Try a sample:</span>
          {samples.map((s) => <button key={s.title} className="chip" onClick={() => { setText(s.text); setError(""); }}>{s.title}</button>)}</div>
      </div>
      {loading && <div className="loader" role="status"><span /><span /><span /><p>Reading the text and scoring it...</p></div>}
      {result && <ResultPanel result={result} notify={notify} />}
    </section>
  );
}
