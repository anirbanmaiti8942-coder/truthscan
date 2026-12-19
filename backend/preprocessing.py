"""Text cleaning, tokenization, stop-word removal, input validation and
descriptive writing-style indicators.

NOTE: `linguistic_indicators` is NOT the model. It only produces readable hints
shown next to the model's prediction. The prediction comes from model.py.
"""
import html
import re
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

MAX_CHARS = 10_000
MIN_WORDS = 5
_URL = re.compile(r"https?://\S+|www\.\S+")
_TAGS = re.compile(r"<[^>]+>")
_CTRL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_NONALPHA = re.compile(r"[^a-z\s]")
_WS = re.compile(r"\s+")


class ValidationError(ValueError):
    pass


def sanitize(text) -> str:
    """Validate and normalise raw user input (strip markup/control chars)."""
    if not isinstance(text, str):
        raise ValidationError("Text must be a string.")
    text = _CTRL.sub("", _TAGS.sub(" ", html.unescape(text))).strip()
    text = _WS.sub(" ", text)
    if len(text.split()) < MIN_WORDS:
        raise ValidationError(f"Enter at least {MIN_WORDS} words so there is something to analyse.")
    if len(text) > MAX_CHARS:
        raise ValidationError(f"Text is too long. The limit is {MAX_CHARS:,} characters.")
    return text


def clean_text(text: str) -> str:
    text = _URL.sub(" ", text.lower())
    return _WS.sub(" ", _NONALPHA.sub(" ", text)).strip()


def tokenize(text: str) -> list[str]:
    return [t for t in clean_text(text).split() if len(t) > 1]


def remove_stopwords(tokens):
    return [t for t in tokens if t not in ENGLISH_STOP_WORDS]


def preprocess(text: str) -> str:
    """Full pipeline used by the TF-IDF vectorizer: clean -> tokenize -> stop-words."""
    return " ".join(remove_stopwords(tokenize(text)))


SENSATIONAL = {"shocking", "unbelievable", "bombshell", "explosive", "exposed", "secret", "miracle",
               "outrageous", "destroyed", "slams", "devastating", "terrifying", "hoax", "scandal",
               "banned", "urgent", "breaking", "cover-up", "conspiracy", "they don't want you to know"}
UNSUPPORTED = ["experts say", "sources say", "people are saying", "many believe", "everyone knows",
               "it is well known", "studies show", "scientists claim", "insiders", "anonymous source"]
ATTRIBUTION = re.compile(r"\b(said|told|according to|reported|announced|confirmed|stated)\b", re.I)
ABSOLUTES = re.compile(r"\b(always|never|everyone|nobody|100%|guaranteed|proven|totally|completely)\b", re.I)


def linguistic_indicators(text: str) -> dict:
    words = re.findall(r"[A-Za-z']+", text)
    n = max(len(words), 1)
    low = text.lower()
    caps = sum(1 for w in words if len(w) > 2 and w.isupper())
    sens = sorted({s for s in SENSATIONAL if s in low})
    uns = [p for p in UNSUPPORTED if p in low]
    items = []
    if text.count("!") >= 2 or caps / n > 0.08:
        items.append({"category": "Language patterns", "level": "flag",
                      "detail": "Heavy use of exclamation marks or ALL-CAPS words, which is common in attention-grabbing writing."})
    else:
        items.append({"category": "Language patterns", "level": "ok",
                      "detail": "Punctuation and capitalisation look fairly neutral."})
    if sens:
        items.append({"category": "Emotional or sensational wording", "level": "flag",
                      "detail": "Charged words found: " + ", ".join(sens[:6]) + "."})
    else:
        items.append({"category": "Emotional or sensational wording", "level": "ok",
                      "detail": "No strongly sensational wording detected."})
    if uns or ABSOLUTES.search(text):
        items.append({"category": "Unsupported claims", "level": "flag",
                      "detail": "Vague sourcing or absolute claims" + (": " + ", ".join(uns[:3]) if uns else "") + "."})
    else:
        items.append({"category": "Unsupported claims", "level": "ok",
                      "detail": "No vague 'experts say' style claims or absolutes detected."})
    if not ATTRIBUTION.search(text):
        items.append({"category": "Missing context", "level": "flag",
                      "detail": "No attributed sources, quotes or named reports were found in the text."})
    else:
        items.append({"category": "Missing context", "level": "ok",
                      "detail": "The text attributes statements to sources. Whether those sources are real still needs checking."})
    return {"items": items, "word_count": len(words)}
