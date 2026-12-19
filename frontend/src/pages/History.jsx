import { useCallback, useEffect, useState } from "react";
import { clearHistory, deleteItem, getHistory } from "../api.js";
const labels = ["Likely Reliable", "Potentially Misleading", "Inconclusive"];

export default function History({ notify }) {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { setItems(await getHistory(q, label)); } catch (e) { notify(e.message, "error"); } finally { setLoading(false); }
  }, [q, label, notify]);
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);

  const clear = async () => {
    if (!window.confirm("Delete all analysis history?")) return;
    try { await clearHistory(); setItems([]); notify("History cleared.", "ok"); } catch (e) { notify(e.message, "error"); }
  };
  const remove = async (id) => { try { await deleteItem(id); setItems(items.filter((i) => i.id !== id)); } catch (e) { notify(e.message, "error"); } };

  return (
    <section className="section narrow">
      <h1>Analysis history</h1>
      <div className="row wrap">
        <input type="search" aria-label="Search history" placeholder="Search previews" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Filter by result" value={label} onChange={(e) => setLabel(e.target.value)}>
          <option value="">All results</option>{labels.map((l) => <option key={l}>{l}</option>)}
        </select>
        <button className="btn ghost small" onClick={clear} disabled={!items.length}>Clear history</button>
      </div>
      {loading ? <p className="muted">Loading...</p> : items.length === 0 ? (
        <p className="empty">No analyses yet. <a href="#/analyze">Analyze your first article.</a></p>
      ) : (
        <ul className="history">{items.map((i) => (
          <li className="card" key={i.id}>
            <p>{i.preview}{i.preview.length >= 200 ? "..." : ""}</p>
            <div className="row between wrap">
              <span><strong>{i.label}</strong> · {i.score ?? "N/A"}{i.score != null && "%"} · {i.mode === "demo" ? "demo mode · " : ""}{i.created_at} UTC</span>
              <button className="btn ghost small" onClick={() => remove(i.id)} aria-label={`Delete analysis ${i.id}`}>Delete</button>
            </div>
          </li>))}</ul>
      )}
    </section>
  );
}
