import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import { EcgLine } from "./EcgLine";

interface HeroProps {
  onStart: () => void;
}

export function Hero({ onStart }: HeroProps) {
  const reduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden px-4 py-16 sm:py-24">
      <div className="absolute inset-0 bg-gradient-to-br from-teal-100/70 via-transparent to-coral-400/20 dark:from-teal-950/40 dark:to-rose-950/30" />
      <div className="relative mx-auto max-w-4xl text-center">
        <motion.div
          initial={reduced ? false : { opacity: 0.5, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-center"
        >
          <motion.div
            animate={reduced ? undefined : { scale: [1, 1.12, 1] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
            className="mb-4"
          >
            <Heart className="h-14 w-14 text-coral-500 fill-coral-500" aria-hidden />
          </motion.div>
        </motion.div>
        <motion.h1
          initial={reduced ? false : { opacity: 0.4, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Listen to the numbers behind your heartbeat.
        </motion.h1>
        <motion.p
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-200"
        >
          An interactive explorer of the classic UCI heart-disease model. Enter the same 13 clinical
          codes the notebook used — no scaling, no encoding — and see a live risk estimate.
        </motion.p>
        <div className="mt-8 flex justify-center">
          <EcgLine />
        </div>
        <motion.button
          type="button"
          onClick={onStart}
          whileHover={reduced ? undefined : { scale: 1.04 }}
          whileTap={reduced ? undefined : { scale: 0.98 }}
          className="mt-8 rounded-full bg-coral-500 px-8 py-3 text-white font-semibold shadow-glow hover:bg-coral-600"
        >
          Check my heart risk
        </motion.button>
      </div>
    </section>
  );
}
