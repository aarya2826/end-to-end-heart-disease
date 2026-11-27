import { motion, useReducedMotion } from "framer-motion";

interface GaugeProps {
  percent: number;
  tone: "green" | "amber" | "red";
}

const COLORS = {
  green: "#2bb3a8",
  amber: "#d97706",
  red: "#e76f6f",
};

export function Gauge({ percent, tone }: GaugeProps) {
  const reduced = useReducedMotion();
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <svg viewBox="0 0 180 180" className="h-44 w-44" role="img" aria-label={`Risk ${percent}%`}>
      <circle cx="90" cy="90" r={radius} fill="none" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="14" />
      <motion.circle
        cx="90"
        cy="90"
        r={radius}
        fill="none"
        stroke={COLORS[tone]}
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: reduced ? 0 : 1.2, ease: "easeOut" }}
        transform="rotate(-90 90 90)"
      />
    </svg>
  );
}
