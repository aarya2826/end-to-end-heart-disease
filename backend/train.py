"""Reproduce the notebook's split and final LogisticRegression model."""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.neighbors import KNeighborsClassifier

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "heart-disease.csv"
MODEL_DIR = ROOT / "model"
MODEL_PATH = MODEL_DIR / "model.joblib"
METRICS_PATH = MODEL_DIR / "metrics.json"
INSIGHTS_PATH = MODEL_DIR / "insights.json"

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

BEST_C = 0.23357214690901212


def load_data() -> tuple[pd.DataFrame, pd.DataFrame, np.ndarray]:
    df = pd.read_csv(DATA_PATH)
    x = df.drop(labels="target", axis=1)
    y = df.target.to_numpy()
    return df, x, y


def split_like_notebook(x: pd.DataFrame, y: np.ndarray):
    np.random.seed(42)
    return train_test_split(x, y, test_size=0.2)


def fit_and_score(models: dict, x_train, x_test, y_train, y_test) -> dict[str, float]:
    np.random.seed(42)
    scores: dict[str, float] = {}
    for name, model in models.items():
        model.fit(x_train, y_train)
        scores[name] = float(model.score(x_test, y_test))
    return scores


def build_insights(
    df: pd.DataFrame,
    x: pd.DataFrame,
    y: np.ndarray,
    x_train,
    x_test,
    y_train,
    y_test,
    clf: LogisticRegression,
) -> dict:
    target_counts = df["target"].value_counts().sort_index()
    sex_crosstab = pd.crosstab(df["target"], df["sex"])
    cp_crosstab = pd.crosstab(df["cp"], df["target"])

    corr = df.corr()
    corr_payload = {
        "columns": corr.columns.tolist(),
        "matrix": corr.round(4).values.tolist(),
    }

    models = {
        "KNN": KNeighborsClassifier(),
        "Logistic Regression": LogisticRegression(max_iter=100),
        "Random Forest": RandomForestClassifier(),
    }
    model_scores = fit_and_score(models, x_train, x_test, y_train, y_test)

    cv_accuracy = float(np.mean(cross_val_score(clf, x, y, cv=5, scoring="accuracy")))
    cv_precision = float(np.mean(cross_val_score(clf, x, y, cv=5, scoring="precision")))
    cv_recall = float(np.mean(cross_val_score(clf, x, y, cv=5, scoring="recall")))
    cv_f1 = float(np.mean(cross_val_score(clf, x, y, cv=5, scoring="f1")))

    coefs = {name: float(value) for name, value in zip(FEATURE_COLUMNS, clf.coef_[0])}

    ranges: dict[str, dict] = {}
    for col in FEATURE_COLUMNS:
        series = df[col]
        unique = sorted(series.unique().tolist())
        ranges[col] = {
            "min": float(series.min()),
            "max": float(series.max()),
            "unique": unique if len(unique) <= 12 else None,
        }

    return {
        "target_distribution": {
            "labels": ["No disease", "Heart disease"],
            "values": [int(target_counts.get(0, 0)), int(target_counts.get(1, 0))],
        },
        "disease_vs_sex": {
            "labels": ["No disease", "Disease"],
            "female": [int(sex_crosstab.loc[0, 0]), int(sex_crosstab.loc[1, 0])],
            "male": [int(sex_crosstab.loc[0, 1]), int(sex_crosstab.loc[1, 1])],
        },
        "chest_pain_vs_target": {
            "labels": [int(i) for i in cp_crosstab.index.tolist()],
            "no_disease": [int(v) for v in cp_crosstab[0].tolist()],
            "disease": [int(v) for v in cp_crosstab[1].tolist()],
        },
        "correlation": corr_payload,
        "model_comparison": model_scores,
        "cv_metrics": {
            "accuracy": cv_accuracy,
            "precision": cv_precision,
            "recall": cv_recall,
            "f1": cv_f1,
        },
        "feature_importance": coefs,
        "feature_ranges": ranges,
        "n_rows": int(len(df)),
    }


def main() -> None:
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    df, x, y = load_data()
    x_train, x_test, y_train, y_test = split_like_notebook(x, y)

    clf = LogisticRegression(C=BEST_C, solver="liblinear")
    clf.fit(x_train, y_train)

    y_pred = clf.predict(x_test)
    accuracy = float(clf.score(x_test, y_test))
    precision = float(precision_score(y_test, y_pred))
    recall = float(recall_score(y_test, y_pred))
    f1 = float(f1_score(y_test, y_pred))

    print(f"Test accuracy: {accuracy:.4f}")
    print(f"Test precision: {precision:.4f}")
    print(f"Test recall: {recall:.4f}")
    print(f"Test F1: {f1:.4f}")

    joblib.dump(
        {
            "model": clf,
            "feature_columns": FEATURE_COLUMNS,
        },
        MODEL_PATH,
    )
    print(f"Saved model to {MODEL_PATH}")

    insights = build_insights(df, x, y, x_train, x_test, y_train, y_test, clf)
    metrics = {
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "cv_accuracy": insights["cv_metrics"]["accuracy"],
        "cv_precision": insights["cv_metrics"]["precision"],
        "cv_recall": insights["cv_metrics"]["recall"],
        "cv_f1": insights["cv_metrics"]["f1"],
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    INSIGHTS_PATH.write_text(json.dumps(insights, indent=2), encoding="utf-8")
    print(f"Saved metrics to {METRICS_PATH}")
    print(f"Saved insights to {INSIGHTS_PATH}")


if __name__ == "__main__":
    main()
