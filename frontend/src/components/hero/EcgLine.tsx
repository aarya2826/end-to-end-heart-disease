import { motion, useReducedMotion } from "framer-motion";

const ECG_PATH =
  "M0 50 H40 L50 50 L58 20 L66 80 L74 50 H110 L118 50 L126 8 L138 92 L148 50 H190 L198 50 L206 28 L214 72 L222 50 H280 L288 50 L296 18 L306 82 L314 50 H360 L368 50 L376 30 L384 70 L392 50 H460";

export function EcgLine() {
  const reduced = useReducedMotion();

  return (
    <svg
      viewBox="0 0 460 100"
      className="w-full max-w-xl h-24 max-h-24 text-tealish-500"
      role="img"
      aria-label="Animated electrocardiogram line"
    >
      <motion.path
        d={ECG_PATH}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduced ? 1 : 0, opacity: 0.4 } as never}
        animate={{ pathLength: 1, opacity: 1 } as never}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
        }
      />
    </svg>
  );
}
