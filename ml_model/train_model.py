"""Train the TruthScan classifier (TF-IDF + Logistic Regression).

Real data (recommended), e.g. Kaggle "Fake and Real News" (Fake.csv + True.csv):
    python train_model.py --fake dataset/Fake.csv --true dataset/True.csv
Or one CSV with columns `text` and `label` (1 = reliable, 0 = fake):
    python train_model.py --csv dataset/news.csv
Smoke test only (tiny sample, NOT a meaningful model):
    python train_model.py --demo
"""
import argparse, json, sys
from pathlib import Path
import joblib, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "backend"))
from preprocessing import preprocess  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("--csv"); ap.add_argument("--fake"); ap.add_argument("--true")
ap.add_argument("--demo", action="store_true")
a = ap.parse_args()

if a.demo:
    df = pd.read_csv(HERE / "dataset" / "sample_demo.csv")
elif a.csv:
    df = pd.read_csv(a.csv)
elif a.fake and a.true:
    df = pd.concat([pd.read_csv(a.fake).assign(label=0), pd.read_csv(a.true).assign(label=1)])
    if "title" in df:
        df["text"] = df["title"].fillna("") + ". " + df["text"].fillna("")
else:
    ap.error("Provide --csv, or --fake and --true, or --demo")

df = df[["text", "label"]].dropna().drop_duplicates("text")
X_tr, X_te, y_tr, y_te = train_test_split(df.text, df.label, test_size=0.2, random_state=42, stratify=df.label)
pipe = Pipeline([("tfidf", TfidfVectorizer(preprocessor=preprocess, tokenizer=str.split, token_pattern=None,
                                           ngram_range=(1, 2), min_df=1 if a.demo else 3, max_features=50000, sublinear_tf=True)),
                 ("clf", LogisticRegression(max_iter=1000, C=2.0))])
pipe.fit(X_tr, y_tr)
pred = pipe.predict(X_te)
acc = accuracy_score(y_te, pred)
print(classification_report(y_te, pred, target_names=["fake", "reliable"], zero_division=0))

out = HERE / "trained_model"; out.mkdir(exist_ok=True)
joblib.dump(pipe, out / "pipeline.joblib")
(out / "metadata.json").write_text(json.dumps({
    "algorithm": "TF-IDF (1-2 grams) + Logistic Regression", "accuracy": round(acc, 4),
    "dataset": "demo sample (tiny, not meaningful)" if a.demo else "custom", "n_train": len(X_tr), "n_test": len(X_te),
    "demo": bool(a.demo)}, indent=2))
print(f"Held-out accuracy: {acc:.3f}. Saved to {out}")
print("Caution: accuracy reflects this dataset only; it will be lower on real-world news.")
