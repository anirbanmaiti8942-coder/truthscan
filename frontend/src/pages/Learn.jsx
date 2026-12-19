const sections = [
  ["What is fake news?", ["Fabricated or distorted content presented as real news. It can be made to deceive, to earn clicks, or to push an agenda."]],
  ["Types of misinformation", ["Misinformation: false but shared without intent to harm.", "Disinformation: false and spread on purpose.", "Satire taken literally.", "Misleading context: true facts framed to give a false impression.", "Manipulated media: edited or AI-generated images, audio and video."]],
  ["How to spot suspicious news", ["Check who published it and whether you can find an author and contact details.", "Look for the date. Old stories often resurface as new.", "Search for the same story on established outlets.", "Open the links and sources it cites.", "Do a reverse image search on key photos."]],
  ["Common manipulation techniques", ["Emotional triggers such as fear and outrage.", "Urgent calls to share.", "Vague authorities like 'experts say'.", "Cherry-picked statistics.", "Lookalike website names."]],
  ["Sharing responsibly", ["Read past the headline before sharing.", "Pause when a story makes you angry.", "Correct mistakes when you spot them.", "Share the original source, not a screenshot."]],
];
export default function Learn() {
  return (<section className="section narrow"><h1>Learn about misinformation</h1>
    {sections.map(([t, items]) => (<details className="card" key={t} open={t === sections[0][0]}><summary>{t}</summary><ul>{items.map((i) => <li key={i}>{i}</li>)}</ul></details>))}</section>);
}
