"""FastAPI inference API for the heart-disease LogisticRegression model."""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent.parent
MODEL_PATH = ROOT / "model" / "model.joblib"
METRICS_PATH = ROOT / "model" / "metrics.json"
INSIGHTS_PATH = ROOT / "model" / "insights.json"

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


class PatientFeatures(BaseModel):
    age: float = Field(..., ge=1, le=120)
    sex: int = Field(..., ge=0, le=1)
    cp: int = Field(..., ge=0, le=3)
    trestbps: float = Field(..., ge=50, le=300)
    chol: float = Field(..., ge=50, le=700)
    fbs: int = Field(..., ge=0, le=1)
    restecg: int = Field(..., ge=0, le=2)
    thalach: float = Field(..., ge=40, le=250)
    exang: int = Field(..., ge=0, le=1)
    oldpeak: float = Field(..., ge=0, le=10)
    slope: int = Field(..., ge=0, le=2)
    ca: int = Field(..., ge=0, le=4)
    thal: int = Field(..., ge=0, le=3)


app = FastAPI(title="Heart Disease Risk API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_bundle: dict | None = None


def get_bundle() -> dict:
    global _bundle
    if _bundle is None:
        if not MODEL_PATH.exists():
            raise HTTPException(
                status_code=503,
                detail="Model not found. Run python backend/train.py first.",
            )
        _bundle = joblib.load(MODEL_PATH)
    return _bundle


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/metrics")
def metrics() -> dict:
    if not METRICS_PATH.exists():
        raise HTTPException(status_code=503, detail="Metrics missing. Train the model first.")
    return json.loads(METRICS_PATH.read_text(encoding="utf-8"))


@app.get("/insights")
def insights() -> dict:
    if not INSIGHTS_PATH.exists():
        raise HTTPException(status_code=503, detail="Insights missing. Train the model first.")
    return json.loads(INSIGHTS_PATH.read_text(encoding="utf-8"))


@app.post("/predict")
def predict(payload: PatientFeatures) -> dict:
    bundle = get_bundle()
    model = bundle["model"]
    values = payload.model_dump()
    frame = pd.DataFrame([{col: values[col] for col in FEATURE_COLUMNS}])

    prediction = int(model.predict(frame)[0])
    proba = model.predict_proba(frame)[0]
    disease_probability = float(proba[1])

    coefs = model.coef_[0]
    contributions = [
        {
            "feature": name,
            "value": float(values[name]),
            "coefficient": float(coef),
            "contribution": float(coef * values[name]),
        }
        for name, coef in zip(FEATURE_COLUMNS, coefs)
    ]
    contributions.sort(key=lambda item: abs(item["contribution"]), reverse=True)

    return {
        "prediction": prediction,
        "probability": disease_probability,
        "contributions": contributions,
    }
