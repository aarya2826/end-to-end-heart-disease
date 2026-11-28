import { useEffect, useState } from "react";
import { FEATURE_LABELS } from "../../constants/features";
import type { PatientForm, PredictResponse } from "../../types";
import { ConsentNotice } from "../layout/ConsentNotice";
import { ContributionChart } from "./ContributionChart";
import { Gauge } from "./Gauge";

interface ResultScreenProps {
  result: PredictResponse;
  inputs?: PatientForm;
  onReset: () => void;
  saveStatus?: "idle" | "saving" | "saved" | "error";
  saveError?: string | null;
  canSave?: boolean;
  isGuest?: boolean;
  onSave?: () => void;
  onSignIn?: () => void;
}

function useCountUp(target: number, duration = 1000) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setValue(target * progress);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

function toneFor(percent: number): "green" | "amber" | "red" {
  if (percent < 35) return "green";
  if (percent < 65) return "amber";
  return "red";
}

function tipsFor(percent: number, prediction: number): string[] {
  if (prediction === 0 && percent < 40) {
    return [
      "Keep moving most days of the week.",
      "A diet rich in plants, fiber, and less salt supports heart health.",
      "Know your numbers: blood pressure, cholesterol, and blood sugar.",
    ];
  }
  return [
    "This is a classroom model on 303 historical records — talk to a clinician for real advice.",
    "Regular activity, not smoking, and managing blood pressure are widely recommended.",
    "Chest pain, shortness of breath, or fainting needs urgent medical care.",
  ];
}

export function ResultScreen({
  result,
  onReset,
  saveStatus = "idle",
  saveError,
  canSave = false,
  isGuest = true,
  onSave,
  onSignIn,
}: ResultScreenProps) {
  const percent = Math.round(result.probability * 100);
  const animated = Math.round(useCountUp(percent));
  const tone = toneFor(percent);
  const card =
    tone === "green"
      ? "border-teal-300 bg-teal-50/70 dark:bg-teal-950/30"
      : tone === "amber"
        ? "border-amber-300 bg-amber-50/70 dark:bg-amber-950/30"
        : "border-coral-400 bg-rose-50/70 dark:bg-rose-950/30";

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div className={`glass rounded-3xl p-6 sm:p-10 border ${card}`}>
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            <Gauge percent={percent} tone={tone} />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-display font-bold">{animated}%</span>
            </div>
          </div>
          <div>
            <p className="text-sm uppercase tracking-wide text-slate-500">Estimated disease probability</p>
            <h2 className="font-display text-3xl font-semibold mt-1">
              {result.prediction === 1 ? "Model flags higher risk" : "Model flags lower risk"}
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">
              Predicted class <strong>{result.prediction}</strong> ({result.prediction === 1 ? "disease" : "no disease"})
              using Logistic Regression (C=0.234, liblinear) — the notebook’s final model, run in your browser.
            </p>
            <ul className="mt-4 list-disc pl-5 space-y-1 text-sm">
              {tipsFor(percent, result.prediction).map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onReset}
                className="rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2 font-medium"
              >
                Check another profile
              </button>
              {isGuest ? (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="rounded-full bg-tealish-500 text-white px-5 py-2 font-medium"
                >
                  Sign in to save
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSave}
                  disabled={!canSave || saveStatus === "saving" || saveStatus === "saved"}
                  className="rounded-full bg-tealish-500 text-white px-5 py-2 font-medium disabled:opacity-60"
                >
                  {saveStatus === "saved" ? "Saved" : saveStatus === "saving" ? "Saving…" : "Save result"}
                </button>
              )}
            </div>
            {saveError ? (
              <p className="mt-3 text-sm text-coral-600" role="alert">
                {saveError}
              </p>
            ) : null}
            <div className="mt-4">
              <ConsentNotice />
            </div>
          </div>
        </div>
      </div>
      <div className="glass rounded-3xl p-6">
        <h3 className="font-display text-xl font-semibold mb-2">Why this score?</h3>
        <p className="text-sm text-slate-500 mb-4">
          Each bar is coefficient × your entered value (log-odds contribution). Red pushes toward disease, teal away.
          Labels: {Object.values(FEATURE_LABELS).slice(0, 3).join(", ")}…
        </p>
        <ContributionChart items={result.contributions} />
      </div>
    </section>
  );
}
