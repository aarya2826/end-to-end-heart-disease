import model from "../model.json";
import type { PatientForm, PredictResponse, RiskLevel } from "../types";

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

export function riskLevelFromPercent(percent: number): RiskLevel {
  if (percent < 35) return "low";
  if (percent < 65) return "moderate";
  return "high";
}

export function predictRisk(form: PatientForm): PredictResponse {
  const values = model.feature_columns.map((name) => Number(form[name as keyof PatientForm]));
  const logit =
    model.intercept + model.coef.reduce((sum, coefficient, index) => sum + coefficient * values[index], 0);
  const probability = sigmoid(logit);
  const contributions = model.feature_columns
    .map((feature, index) => ({
      feature,
      value: values[index],
      coefficient: model.coef[index],
      contribution: model.coef[index] * values[index],
    }))
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  return {
    prediction: probability >= 0.5 ? 1 : 0,
    probability,
    contributions,
  };
}
