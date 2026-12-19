# TRUTHSCAN – AI-Based Fake News Detector

Paste a news article or headline and get an **estimated** credibility score with an explanation. Results are statistical estimates from writing patterns, never verified facts.

Stack: React (Vite) · Flask · scikit-learn (TF-IDF + Logistic Regression) · SQLite.

## Structure
```
backend/    app.py (API) · model.py · preprocessing.py · database.py · requirements.txt
ml_model/   train_model.py · dataset/ · trained_model/ (created by training)
frontend/   React app (src/pages, src/components)
```

## Run locally
Requires Python 3.10+ and Node 18+.

1. Backend
   ```
   cd backend
   python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```
2. Train a model (pick one)
   - **Real (recommended):** download the Kaggle "Fake and Real News Dataset" (`Fake.csv`, `True.csv`) into `ml_model/dataset/`, then
     `cd ../ml_model && python train_model.py --fake dataset/Fake.csv --true dataset/True.csv`
   - Own CSV with `text` and `label` (1 = reliable, 0 = fake): `python train_model.py --csv dataset/news.csv`
   - **Demo only:** `python train_model.py --demo` trains on a 16-row sample so the app runs. The UI shows a *Demo mode* banner because that model is not meaningful.
   With no trained model at all, the app still runs but returns "Inconclusive" with no score.
3. Start the API: `cd ../backend && python app.py` (port 5000)
4. Frontend (new terminal): `cd frontend && npm install && npm run dev`, then open http://localhost:5173

## API
| Method | Path | Purpose |
|---|---|---|
| POST | /api/analyze | `{text}` → label, score, indicators, explanation |
| GET | /api/history?q=&label= | search/filter history |
| DELETE | /api/history, /api/history/<id> | clear or delete |
| GET | /api/samples, /api/health | samples; status and mode |

## Honest limitations
- The classifier learns the style of its training set. The Kaggle set has known shortcuts (e.g. agency tags), so high held-out accuracy overstates real-world accuracy. Report the dataset with any accuracy number.
- It can't verify facts, images or recent events.
- "Writing-style indicators" are simple rule checks shown for context, separate from the model.
- Security: input is sanitized and length-limited, React escapes output, SQL is parameterized, only a 200-char preview is stored, no API keys are used.
- NLTK isn't required: tokenization and stop-words use regex plus scikit-learn's stop-word list.
