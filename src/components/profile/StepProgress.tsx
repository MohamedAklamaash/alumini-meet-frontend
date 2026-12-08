import { motion, useReducedMotion } from "framer-motion";

type Props = { step: number; total: number; titles: string[] };

export default function StepProgress({ step, total, titles }: Props) {
  const reduce = useReducedMotion();
  return (
    <div role="group" aria-label={`Step ${step + 1} of ${total}: ${titles[step]}`}>
      <div className="flex items-baseline justify-between">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-deep">Step {step + 1} of {total}</p>
        <p className="text-sm text-ink/60">{titles[step]}</p>
      </div>
      <div className="mt-2 h-1.5 sm:mt-3 overflow-hidden rounded-full bg-ink/10" aria-hidden>
        <motion.div
          className="h-full rounded-full bg-brand-deep"
          initial={false}
          animate={{ width: `${((step + 1) / total) * 100}%` }}
          transition={reduce ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
