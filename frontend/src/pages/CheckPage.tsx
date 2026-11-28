import { useEffect, useRef, useState } from "react";
import { RiskForm } from "../components/form/RiskForm";
import { LoadingScreen } from "../components/results/LoadingScreen";
import { ResultScreen } from "../components/results/ResultScreen";
import { useAuth } from "../context/AuthContext";
import { saveCheck } from "../lib/checks";
import { predictRisk, riskLevelFromPercent } from "../lib/predict";
import type { PatientForm, PredictResponse } from "../types";

interface CheckPageProps {
  onSignIn: () => void;
}

export function CheckPage({ onSignIn }: CheckPageProps) {
  const { user, configured } = useAuth();
  const [phase, setPhase] = useState<"form" | "loading" | "result">("form");
  const [form, setForm] = useState<PatientForm | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const autoSaved = useRef(false);

  const persist = async (payload: PatientForm, prediction: PredictResponse) => {
    if (!user) return;
    setSaveStatus("saving");
    setSaveError(null);
    try {
      const percent = Math.round(prediction.probability * 100);
      await saveCheck(user.uid, payload, percent, riskLevelFromPercent(percent));
      sessionStorage.removeItem("pendingCheck");
      setSaveStatus("saved");
    } catch (err) {
      setSaveStatus("error");
      setSaveError(err instanceof Error ? err.message : "Could not save");
    }
  };

  useEffect(() => {
    const raw = sessionStorage.getItem("pendingCheck");
    if (!raw) return;
    try {
      const pending = JSON.parse(raw) as { form: PatientForm; result: PredictResponse };
      setForm(pending.form);
      setResult(pending.result);
      setPhase("result");
    } catch {
      sessionStorage.removeItem("pendingCheck");
    }
  }, []);

  const handleSubmit = async (nextForm: PatientForm) => {
    setError(null);
    setPhase("loading");
    const started = Date.now();
    try {
      const prediction = predictRisk(nextForm);
      const wait = Math.max(0, 1200 - (Date.now() - started));
      await new Promise((resolve) => setTimeout(resolve, wait));
      setForm(nextForm);
      setResult(prediction);
      setSaveStatus("idle");
      setSaveError(null);
      autoSaved.current = false;
      setPhase("result");
    } catch (err) {
      const wait = Math.max(0, 1200 - (Date.now() - started));
      await new Promise((resolve) => setTimeout(resolve, wait));
      setError(err instanceof Error ? err.message : "Prediction failed");
      setPhase("form");
    }
  };

  useEffect(() => {
    if (phase !== "result" || !user || !form || !result || autoSaved.current) return;
    autoSaved.current = true;
    void persist(form, result);
  }, [phase, user, form, result]);

  return (
    <>
      {error ? (
        <p className="mx-auto max-w-3xl px-4 pt-6 text-sm text-coral-600" role="alert">
          {error}
        </p>
      ) : null}
      {phase === "form" ? <RiskForm onSubmit={handleSubmit} /> : null}
      {phase === "loading" ? <LoadingScreen /> : null}
      {phase === "result" && result ? (
        <ResultScreen
          result={result}
          inputs={form ?? undefined}
          onReset={() => {
            setPhase("form");
            setSaveStatus("idle");
          }}
          saveStatus={saveStatus}
          saveError={saveError}
          canSave={Boolean(user) && configured}
          isGuest={!user}
          onSave={() => {
            if (form && result) void persist(form, result);
          }}
          onSignIn={() => {
            if (form && result) {
              sessionStorage.setItem("pendingCheck", JSON.stringify({ form, result }));
            }
            onSignIn();
          }}
        />
      ) : null}
    </>
  );
}
