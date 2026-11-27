import type { PatientForm } from "../types";

export interface Choice {
  value: number;
  label: string;
  hint: string;
}

export interface FieldMeta {
  key: keyof PatientForm;
  label: string;
  tooltip: string;
  kind: "number" | "choice";
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  choices?: Choice[];
}

export const FEATURE_LABELS: Record<keyof PatientForm, string> = {
  age: "Age",
  sex: "Sex",
  cp: "Chest pain type",
  trestbps: "Resting blood pressure",
  chol: "Cholesterol",
  fbs: "Fasting blood sugar",
  restecg: "Resting ECG",
  thalach: "Max heart rate",
  exang: "Exercise angina",
  oldpeak: "ST depression",
  slope: "ST slope",
  ca: "Major vessels (ca)",
  thal: "Thalassemia (thal)",
};

export const DEFAULT_FORM: PatientForm = {
  age: 54,
  sex: 1,
  cp: 0,
  trestbps: 130,
  chol: 246,
  fbs: 0,
  restecg: 1,
  thalach: 150,
  exang: 0,
  oldpeak: 1.0,
  slope: 1,
  ca: 0,
  thal: 2,
};

export const STEP_FIELDS: FieldMeta[][] = [
  [
    {
      key: "age",
      label: "Age",
      tooltip: "Age in years. The training data ranged from 29 to 77.",
      kind: "number",
      min: 29,
      max: 77,
      step: 1,
      unit: "years",
    },
    {
      key: "sex",
      label: "Sex",
      tooltip: "Biological sex as recorded in the dataset: 0 = female, 1 = male.",
      kind: "choice",
      choices: [
        { value: 0, label: "Female", hint: "code 0" },
        { value: 1, label: "Male", hint: "code 1" },
      ],
    },
  ],
  [
    {
      key: "cp",
      label: "Chest pain type",
      tooltip: "Chest pain category from the dataset (codes 0–3). Higher codes are not always worse — the model learned its own pattern.",
      kind: "choice",
      choices: [
        { value: 0, label: "Typical angina", hint: "code 0" },
        { value: 1, label: "Atypical angina", hint: "code 1" },
        { value: 2, label: "Non-anginal pain", hint: "code 2" },
        { value: 3, label: "Asymptomatic", hint: "code 3" },
      ],
    },
    {
      key: "trestbps",
      label: "Resting blood pressure",
      tooltip: "Resting systolic blood pressure in mm Hg. Training values ranged from 94 to 200.",
      kind: "number",
      min: 94,
      max: 200,
      step: 1,
      unit: "mm Hg",
    },
    {
      key: "chol",
      label: "Cholesterol",
      tooltip: "Serum cholesterol in mg/dl. Training values ranged from 126 to 564.",
      kind: "number",
      min: 126,
      max: 564,
      step: 1,
      unit: "mg/dl",
    },
    {
      key: "fbs",
      label: "Fasting blood sugar",
      tooltip: "Whether fasting blood sugar is above 120 mg/dl (1) or not (0).",
      kind: "choice",
      choices: [
        { value: 0, label: "≤ 120 mg/dl", hint: "code 0" },
        { value: 1, label: "> 120 mg/dl", hint: "code 1" },
      ],
    },
    {
      key: "restecg",
      label: "Resting ECG",
      tooltip: "Resting electrocardiogram result. Dataset codes: 0, 1, or 2.",
      kind: "choice",
      choices: [
        { value: 0, label: "Normal", hint: "code 0" },
        { value: 1, label: "ST-T abnormality", hint: "code 1" },
        { value: 2, label: "Left ventricular hypertrophy", hint: "code 2" },
      ],
    },
  ],
  [
    {
      key: "thalach",
      label: "Max heart rate",
      tooltip: "Maximum heart rate achieved during the test. Training values ranged from 71 to 202.",
      kind: "number",
      min: 71,
      max: 202,
      step: 1,
      unit: "bpm",
    },
    {
      key: "exang",
      label: "Exercise-induced angina",
      tooltip: "Chest pain triggered by exercise: 1 = yes, 0 = no.",
      kind: "choice",
      choices: [
        { value: 0, label: "No", hint: "code 0" },
        { value: 1, label: "Yes", hint: "code 1" },
      ],
    },
    {
      key: "oldpeak",
      label: "ST depression (oldpeak)",
      tooltip: "ST depression induced by exercise relative to rest. Training values ranged from 0.0 to 6.2.",
      kind: "number",
      min: 0,
      max: 6.2,
      step: 0.1,
    },
    {
      key: "slope",
      label: "Slope of peak ST",
      tooltip: "Slope of the peak exercise ST segment. Dataset codes: 0, 1, or 2.",
      kind: "choice",
      choices: [
        { value: 0, label: "Upsloping", hint: "code 0" },
        { value: 1, label: "Flat", hint: "code 1" },
        { value: 2, label: "Downsloping", hint: "code 2" },
      ],
    },
    {
      key: "ca",
      label: "Major vessels colored",
      tooltip: "Number of major vessels (0–4) colored by fluoroscopy. 4 appears in the CSV.",
      kind: "choice",
      choices: [
        { value: 0, label: "0 vessels", hint: "code 0" },
        { value: 1, label: "1 vessel", hint: "code 1" },
        { value: 2, label: "2 vessels", hint: "code 2" },
        { value: 3, label: "3 vessels", hint: "code 3" },
        { value: 4, label: "4 vessels", hint: "code 4" },
      ],
    },
    {
      key: "thal",
      label: "Thalassemia result",
      tooltip: "Thallium stress test result. Dataset codes: 0, 1, 2, 3.",
      kind: "choice",
      choices: [
        { value: 0, label: "Not described (0)", hint: "code 0" },
        { value: 1, label: "Normal", hint: "code 1" },
        { value: 2, label: "Fixed defect", hint: "code 2" },
        { value: 3, label: "Reversible defect", hint: "code 3" },
      ],
    },
  ],
];

export const STEP_TITLES = ["About you", "Resting measures", "Exercise & imaging"];
