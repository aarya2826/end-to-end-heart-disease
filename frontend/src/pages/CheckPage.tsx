import { useState } from "react";
import { predictRisk } from "../api";
import { RiskForm } from "../components/form/RiskForm";
import { LoadingScreen } from "../components/results/LoadingScreen";
import { ResultScreen } from "../components/results/ResultScreen";
import type { PatientForm, PredictResponse } from "../types";

export function CheckPage() {
  const [phase, setPhase] = useState<"form" | "loading" | "result">("form");
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (form: PatientForm) => {
    setError(null);
    setPhase("loading");
    const started = Date.now();
    try {
      const prediction = await predictRisk(form);
      const wait = Math.max(0, 1200 - (Date.now() - started));
      await new Promise((resolve) => setTimeout(resolve, wait));
      setResult(prediction);
      setPhase("result");
    } catch (err) {
      const wait = Math.max(0, 1200 - (Date.now() - started));
      await new Promise((resolve) => setTimeout(resolve, wait));
      setError(err instanceof Error ? err.message : "Prediction failed");
      setPhase("form");
    }
  };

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
        <ResultScreen result={result} onReset={() => setPhase("form")} />
      ) : null}
    </>
  );
}
