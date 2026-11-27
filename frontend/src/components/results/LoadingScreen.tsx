import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";

export function LoadingScreen() {
  const reduced = useReducedMotion();
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4">
      <motion.div
        animate={reduced ? undefined : { scale: [1, 1.18, 1] }}
        transition={{ duration: 0.9, repeat: Infinity }}
      >
        <Heart className="h-16 w-16 fill-coral-500 text-coral-500" aria-hidden />
      </motion.div>
      <p className="text-lg font-medium">Analyzing your data...</p>
    </div>
  );
}
