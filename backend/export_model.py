"""Export LogisticRegression weights for client-side prediction and verify."""

from __future__ import annotations

import json
import math
from pathlib import Path

import joblib
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
MODEL_PATH = ROOT / "model" / "model.joblib"
OUT_PATH = ROOT / "frontend" / "src" / "model.json"
INSIGHTS_SRC = ROOT / "model" / "insights.json"
METRICS_SRC = ROOT / "model" / "metrics.json"
DATA_DIR = ROOT / "frontend" / "src" / "data"

FEATURE_COLUMNS = [
    "age",
    "sex",
    "cp",
    "trestbps",
    "chol",
    "fbs",
    "restecg",
    "thalach",
    "exang",
    "oldpeak",
    "slope",
    "ca",
    "thal",
]


def sigmoid(z: float) -> float:
    return 1.0 / (1.0 + math.exp(-z))


def js_formula(coef: list[float], intercept: float, values: list[float]) -> float:
    logit = intercept + sum(c * v for c, v in zip(coef, values))
    return sigmoid(logit)


def main() -> None:
    bundle = joblib.load(MODEL_PATH)
    model = bundle["model"]
    coef = [float(x) for x in model.coef_[0]]
    intercept = float(model.intercept_[0])
    payload = {
        "feature_columns": FEATURE_COLUMNS,
        "coef": coef,
        "intercept": intercept,
    }
    OUT_PATH.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Wrote {OUT_PATH}")

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if INSIGHTS_SRC.exists():
        (DATA_DIR / "insights.json").write_text(INSIGHTS_SRC.read_text(encoding="utf-8"), encoding="utf-8")
    if METRICS_SRC.exists():
        (DATA_DIR / "metrics.json").write_text(METRICS_SRC.read_text(encoding="utf-8"), encoding="utf-8")

    df = pd.read_csv(ROOT / "data" / "heart-disease.csv")
    samples = df[FEATURE_COLUMNS].head(5)
    print("\nVerification (sklearn vs JS sigmoid formula):")
    all_ok = True
    for i, row in samples.iterrows():
        values = [float(row[col]) for col in FEATURE_COLUMNS]
        frame = pd.DataFrame([dict(zip(FEATURE_COLUMNS, values))])
        py_proba = float(model.predict_proba(frame)[0][1])
        js_proba = js_formula(coef, intercept, values)
        delta = abs(py_proba - js_proba)
        ok = delta < 1e-10
        all_ok = all_ok and ok
        print(
            f"  row {i}: sklearn={py_proba:.12f}  js={js_proba:.12f}  delta={delta:.2e}  {'OK' if ok else 'MISMATCH'}"
        )
    if not all_ok:
        raise SystemExit("Client formula does not match sklearn.")
    print("All 5 samples match.")


if __name__ == "__main__":
    main()
