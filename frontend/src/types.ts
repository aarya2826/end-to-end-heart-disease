export interface PatientForm {
  age: number;
  sex: number;
  cp: number;
  trestbps: number;
  chol: number;
  fbs: number;
  restecg: number;
  thalach: number;
  exang: number;
  oldpeak: number;
  slope: number;
  ca: number;
  thal: number;
}

export interface Contribution {
  feature: string;
  value: number;
  coefficient: number;
  contribution: number;
}

export interface PredictResponse {
  prediction: number;
  probability: number;
  contributions: Contribution[];
}

export interface MetricsResponse {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  cv_accuracy: number;
  cv_precision: number;
  cv_recall: number;
  cv_f1: number;
}

export interface InsightsResponse {
  target_distribution: { labels: string[]; values: number[] };
  disease_vs_sex: { labels: string[]; female: number[]; male: number[] };
  chest_pain_vs_target: { labels: number[]; no_disease: number[]; disease: number[] };
  correlation: { columns: string[]; matrix: number[][] };
  model_comparison: Record<string, number>;
  cv_metrics: { accuracy: number; precision: number; recall: number; f1: number };
  feature_importance: Record<string, number>;
  n_rows: number;
}

export type RiskLevel = "low" | "moderate" | "high";

export interface SavedCheck {
  id: string;
  inputs: PatientForm;
  riskPercent: number;
  riskLevel: RiskLevel;
  createdAt: Date;
}

export type AppView = "home" | "check" | "insights" | "history" | "auth";
