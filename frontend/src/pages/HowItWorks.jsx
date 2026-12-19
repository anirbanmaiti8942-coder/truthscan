const steps = [
  ["Submit", "You paste an article or headline. Input is validated and stripped of markup."],
  ["Clean", "URLs, punctuation and numbers are removed and the text is lowercased."],
  ["Tokenize", "The text is split into words and common stop-words such as 'the' are dropped."],
  ["Vectorize", "TF-IDF turns words and word pairs into numbers, weighting distinctive terms."],
  ["Classify", "A Logistic Regression model outputs the probability the text resembles reliable articles."],
  ["Explain", "The score becomes a label, with influential words, style indicators and next steps."],
];
export default function HowItWorks() {
  return (
    <section className="section narrow">
      <h1>How it works</h1>
      <p className="lead">TRUTHSCAN is a standard supervised text-classification pipeline built with scikit-learn.</p>
      <svg viewBox="0 0 720 90" className="flow" role="img" aria-label="Workflow: submit, clean, tokenize, vectorize, classify, explain">
        {steps.map(([t], i) => (<g key={t}><rect x={i * 120 + 4} y="20" width="104" height="50" rx="12" className="flow-box" /><text x={i * 120 + 56} y="50" textAnchor="middle" className="flow-text">{t}</text>{i < 5 && <path d={`M${i * 120 + 108} 45 h12`} className="flow-arrow" />}</g>))}
      </svg>
      <ol className="steps detail">{steps.map(([t, d]) => <li key={t}><strong>{t}</strong><p>{d}</p></li>)}</ol>
      <div className="card"><h3>Limits</h3><p>The model learns writing patterns from a labelled dataset. It cannot check facts, see images, or know about events after its training data. Well-written falsehoods can look reliable, and honest articles with emotional wording can look suspicious.</p></div>
    </section>
  );
}
