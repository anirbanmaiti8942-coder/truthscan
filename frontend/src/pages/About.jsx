const blocks = [
  ["Purpose", "TRUTHSCAN helps people slow down and ask better questions before they trust or share a news story."],
  ["The problem", "False and manipulated stories are cheap to produce and spread quickly through social platforms, which makes it hard to tell what to trust."],
  ["Objectives", "Build a working, explainable detector. Show how NLP and machine learning apply to misinformation. Teach readers to verify sources themselves."],
  ["Role of AI", "A classifier estimates how closely a text's wording matches articles labelled reliable or fake. It supports human judgement and never replaces it."],
  ["Ethical use", "Results are probabilities, not verdicts. Training data can carry bias. Only short previews are stored, and you can delete them. Do not use a result to accuse a person or publisher."],
];
export default function About() {
  return (<section className="section narrow"><h1>About TRUTHSCAN</h1>
    {blocks.map(([t, d]) => <article className="card" key={t}><h2>{t}</h2><p>{d}</p></article>)}</section>);
}
