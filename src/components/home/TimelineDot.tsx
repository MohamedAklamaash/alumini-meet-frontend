import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = { delay?: number; className?: string; tone?: "light" | "dark" };

export default function TimelineDot({ delay = 0, className, tone = "light" }: Props) {
  const reduce = useReducedMotion();
  const color = tone === "dark" ? "bg-brand" : "bg-brand-deep";
  return (
    <span aria-hidden className={cn("pointer-events-none absolute size-2.5", className)}>
      {!reduce && (
        <motion.span
          className={cn("absolute inset-0 rounded-full", color)}
          initial={{ scale: 1, opacity: 0 }}
          whileInView={{ scale: 3, opacity: [0, 0.35, 0] }}
          viewport={{ once: true, margin: "-12% 0px" }}
          transition={{ duration: 1, delay: delay + 0.1, ease: "easeOut" }}
        />
      )}
      <motion.span
        className={cn("absolute inset-0 rounded-full", color)}
        initial={reduce ? false : { scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-12% 0px" }}
        transition={{ type: "spring", stiffness: 420, damping: 18, delay }}
      />
    </span>
  );
}
