"""Loads the trained scikit-learn pipeline and produces predictions + explanations.

Modes
 - "trained": pipeline.joblib exists and was trained on a real dataset.
 - "demo":    pipeline missing, or trained only on the tiny demo sample. Output is for
              demonstrating the app and must not be treated as a real credibility estimate.
"""
import json
from pathlib import Path
import joblib
import numpy as np
from preprocessing import linguistic_indicators

MODEL_DIR = Path(__file__).resolve().parent.parent / "ml_model" / "trained_model"
PIPE_PATH, META_PATH = MODEL_DIR / "pipeline.joblib", MODEL_DIR / "metadata.json"

DISCLAIMER = ("This is a statistical estimate based on writing patterns learned from a training dataset. "
              "It cannot verify facts. Always check the original source.")
SUGGESTIONS = ["Verify the original source and who published it.", "Check the publication date.",
               "Compare with trusted news organisations.", "Look for independent confirmation of key claims."]


class Detector:
    def __init__(self):
        self.pipe, self.meta = None, {}
        if PIPE_PATH.exists():
            self.pipe = joblib.load(PIPE_PATH)
            if META_PATH.exists():
                self.meta = json.loads(META_PATH.read_text())

    @property
    def mode(self):
        return "trained" if self.pipe is not None and not self.meta.get("demo") else "demo"

    def _top_terms(self, text, k=6):
        vec, clf = self.pipe.named_steps["tfidf"], self.pipe.named_steps["clf"]
        if not hasattr(clf, "coef_"):
            return []
        x = vec.transform([text])
        contrib = x.multiply(clf.coef_[0]).toarray()[0]  # + pushes toward "real", - toward "fake"
        names = vec.get_feature_names_out()
        idx = np.argsort(contrib)
        fake = [names[i] for i in idx[:k] if contrib[i] < 0]
        real = [names[i] for i in idx[::-1][:k] if contrib[i] > 0]
        return {"toward_misleading": fake, "toward_reliable": real}

    def analyze(self, text: str) -> dict:
        ind = linguistic_indicators(text)
        out = {"mode": self.mode, "disclaimer": DISCLAIMER, "suggestions": SUGGESTIONS,
               "indicators": ind["items"], "word_count": ind["word_count"],
               "model_info": {"algorithm": self.meta.get("algorithm"), "accuracy_on_holdout": self.meta.get("accuracy"),
                              "dataset": self.meta.get("dataset")}}
        if self.pipe is None:
            out.update(label="Inconclusive", score=None, confidence=None, top_terms=[],
                       explanation="No trained model is installed, so no prediction was made. Only the writing-style "
                                   "indicators below are shown. See the README to train a model.")
            return out
        p_real = float(self.pipe.predict_proba([text])[0][list(self.pipe.classes_).index(1)])
        score = round(p_real * 100)
        label = "Likely Reliable" if score >= 65 else "Potentially Misleading" if score <= 35 else "Inconclusive"
        if ind["word_count"] < 30 and label != "Inconclusive":
            label = "Inconclusive"  # very short text: not enough signal
        out.update(label=label, score=score, confidence=round(abs(p_real - 0.5) * 200), top_terms=self._top_terms(text))
        why = {"Likely Reliable": "The wording resembles articles labelled reliable in the training data.",
               "Potentially Misleading": "The wording resembles articles labelled fake in the training data.",
               "Inconclusive": "The model found mixed signals, or the text is too short to judge."}[label]
        if self.mode == "demo":
            why = "DEMO MODE: the model was trained on a tiny sample for testing only, so this result is not meaningful. " + why
        out["explanation"] = why
        return out
