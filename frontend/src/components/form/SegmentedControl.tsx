import type { Choice } from "../../constants/features";

interface SegmentedControlProps {
  name: string;
  value: number;
  choices: Choice[];
  onChange: (value: number) => void;
}

export function SegmentedControl({ name, value, choices, onChange }: SegmentedControlProps) {
  return (
    <div role="radiogroup" aria-label={name} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {choices.map((choice) => {
        const selected = choice.value === value;
        return (
          <button
            key={choice.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(choice.value)}
            className={`rounded-2xl px-4 py-3 text-left transition border ${
              selected
                ? "border-tealish-500 bg-teal-50 dark:bg-teal-950/40 ring-2 ring-tealish-500"
                : "border-slate-200 dark:border-slate-700 hover:border-tealish-400"
            }`}
          >
            <span className="block font-medium">{choice.label}</span>
            <span className="text-xs text-slate-500">{choice.hint}</span>
          </button>
        );
      })}
    </div>
  );
}
