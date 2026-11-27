import { Info } from "lucide-react";
import { useId, useState } from "react";

export function FieldTooltip({ text }: { text: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        aria-label="More information"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="rounded-full p-1 text-tealish-600 hover:bg-teal-50 dark:hover:bg-slate-800"
      >
        <Info className="h-4 w-4" />
      </button>
      {open ? (
        <span
          id={id}
          role="tooltip"
          className="absolute left-1/2 top-full z-20 mt-2 w-56 -translate-x-1/2 rounded-xl glass px-3 py-2 text-left text-xs leading-relaxed"
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}
