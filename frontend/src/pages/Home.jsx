const steps = ["Paste an article or headline", "The text is cleaned and tokenized", "A trained classifier scores the wording", "You get a score, an explanation and next steps"];
const features = [["Credibility estimate", "A 0-100% score from a scikit-learn model, with its confidence."], ["Plain-language reasons", "See which words and writing patterns shaped the result."], ["Private history", "Only a short preview is saved, and you can clear it anytime."], ["Shareable reports", "Copy the result or download it as a PDF."]];
export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>Don't Believe Everything You Read. Verify It.</h1>
          <p className="lead">Misinformation spreads faster than corrections. TRUTHSCAN reads a news article or headline, estimates how reliable its wording looks, and shows you what to check next.</p>
          <div className="row"><a className="btn" href="#/analyze">Analyze News Now</a><a className="btn ghost" href="#/how-it-works">Learn How It Works</a></div>
        </div>
        <svg className="hero-art" viewBox="0 0 320 260" role="img" aria-label="Article being scanned by an AI model">
          <rect x="40" y="20" width="170" height="220" rx="14" className="art-card" />
          {[50, 70, 90, 110, 130, 150, 170].map((y, i) => <rect key={y} x="58" y={y} width={i % 3 === 2 ? 90 : 134} height="8" rx="4" className="art-line" />)}
          <rect x="52" y="104" width="146" height="26" rx="6" className="art-flag" />
          <circle cx="235" cy="120" r="56" className="art-lens" /><circle cx="235" cy="120" r="38" className="art-lens-in" />
          <path d="M276 160 L304 196" className="art-handle" />
          <path d="M218 120 l12 12 l24 -26" className="art-check" />
        </svg>
      </section>
      <section className="stats" aria-label="Why this matters">
        <div><b>1 in 2</b><span>people say they have trouble telling real news from fake. (Survey-based; varies by country and study.)</span></div>
        <div><b>6 steps</b><span>from raw text to an explained estimate.</span></div>
        <div><b>0</b><span>claims that a result is proven true or false.</span></div>
      </section>
      <section className="section"><h2>How it works</h2>
        <ol className="steps">{steps.map((s) => <li key={s}>{s}</li>)}</ol></section>
      <section className="section"><h2>What you get</h2>
        <div className="grid">{features.map(([t, d]) => <article className="card" key={t}><h3>{t}</h3><p>{d}</p></article>)}</div></section>
    </>
  );
}
