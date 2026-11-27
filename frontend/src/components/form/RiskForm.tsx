import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { DEFAULT_FORM, STEP_FIELDS, STEP_TITLES, type FieldMeta } from "../../constants/features";
import type { PatientForm } from "../../types";
import { FieldTooltip } from "./FieldTooltip";
import { NumberField } from "./NumberField";
import { SegmentedControl } from "./SegmentedControl";

interface RiskFormProps {
  onSubmit: (form: PatientForm) => void;
}

function isValid(field: FieldMeta, value: number): boolean {
  if (field.kind === "number") {
    return value >= (field.min ?? -Infinity) && value <= (field.max ?? Infinity) && !Number.isNaN(value);
  }
  return field.choices?.some((choice) => choice.value === value) ?? false;
}

export function RiskForm({ onSubmit }: RiskFormProps) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<PatientForm>(DEFAULT_FORM);
  const [shake, setShake] = useState(false);
  const [direction, setDirection] = useState(1);

  const fields = STEP_FIELDS[step];
  const errors = useMemo(
    () => fields.filter((field) => !isValid(field, form[field.key])),
    [fields, form],
  );

  const goNext = () => {
    if (errors.length > 0) {
      setShake(true);
      window.setTimeout(() => setShake(false), 500);
      return;
    }
    if (step === STEP_FIELDS.length - 1) {
      onSubmit(form);
      return;
    }
    setDirection(1);
    setStep((prev) => prev + 1);
  };

  const goBack = () => {
    setDirection(-1);
    setStep((prev) => Math.max(0, prev - 1));
  };

  const progress = ((step + 1) / STEP_FIELDS.length) * 100;

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium">
            Step {step + 1} of {STEP_FIELDS.length}: {STEP_TITLES[step]}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <motion.div
            className="h-full bg-tealish-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: reduced ? 0 : 0.35 }}
          />
        </div>
      </div>
      <motion.div
        animate={shake && !reduced ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
        className="glass rounded-3xl p-6 sm:p-8"
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={reduced ? false : { x: direction * 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduced ? undefined : { x: direction * -40, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="space-y-6"
          >
            {fields.map((field) => {
              const valid = isValid(field, form[field.key]);
              return (
                <div key={field.key} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label id={`${field.key}-label`} htmlFor={field.key} className="font-medium">
                      {field.label}
                    </label>
                    <FieldTooltip text={field.tooltip} />
                    {valid ? <Check className="h-4 w-4 text-tealish-500" aria-label="Valid" /> : null}
                  </div>
                  {field.kind === "number" ? (
                    <NumberField
                      id={field.key}
                      value={form[field.key]}
                      min={field.min ?? 0}
                      max={field.max ?? 0}
                      step={field.step ?? 1}
                      unit={field.unit}
                      invalid={!valid}
                      onChange={(value) => setForm((prev) => ({ ...prev, [field.key]: value }))}
                    />
                  ) : (
                    <SegmentedControl
                      name={field.label}
                      value={form[field.key]}
                      choices={field.choices ?? []}
                      onChange={(value) => setForm((prev) => ({ ...prev, [field.key]: value }))}
                    />
                  )}
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex justify-between">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 0}
            className="inline-flex items-center gap-1 rounded-full px-4 py-2 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-1 rounded-full bg-tealish-500 px-5 py-2 text-white font-medium hover:bg-tealish-600"
          >
            {step === STEP_FIELDS.length - 1 ? "See my result" : "Continue"}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
