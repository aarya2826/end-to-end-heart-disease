interface NumberFieldProps {
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  invalid?: boolean;
  onChange: (value: number) => void;
}

export function NumberField({
  id,
  value,
  min,
  max,
  step,
  unit,
  invalid,
  onChange,
}: NumberFieldProps) {
  return (
    <div className="space-y-2">
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-tealish-500"
        aria-invalid={invalid}
      />
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-labelledby={`${id}-label`}
          aria-invalid={invalid}
          onChange={(event) => onChange(Number(event.target.value))}
          className={`w-28 rounded-xl border bg-white/80 dark:bg-slate-900/70 px-3 py-2 ${
            invalid ? "border-coral-500" : "border-slate-200 dark:border-slate-700"
          }`}
        />
        {unit ? <span className="text-sm text-slate-500">{unit}</span> : null}
        <span className="ml-auto text-xs text-slate-400">
          {min}–{max}
        </span>
      </div>
    </div>
  );
}
