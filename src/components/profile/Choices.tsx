import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type Choice = { value: string; label: string; hint?: string };

type Props = {
  label: string;
  name: string;
  value: string;
  options: Choice[];
  onChange: (value: string) => void;
  error?: string;
};

function useRadioKeys(options: Choice[], value: string, onChange: (v: string) => void) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };
  const tabbable = (i: number) => (value ? options[i].value === value : i === 0);
  return { refs, onKeyDown, tabbable };
}

function Group({ label, name, error, children }: Pick<Props, "label" | "name" | "error"> & { children: React.ReactNode }) {
  return (
    <div data-field={name} role="radiogroup" aria-label={label} aria-invalid={error ? true : undefined}>
      <p className="mb-1.5 text-sm font-semibold sm:mb-2 text-ink">{label}</p>
      {children}
      {error && <p className="mt-1.5 text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function SegmentedChoice({ label, name, value, options, onChange, error }: Props) {
  const { refs, onKeyDown, tabbable } = useRadioKeys(options, value, onChange);
  return (
    <Group label={label} name={name} error={error}>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => {
          const selected = o.value === value;
          return (
            <button
              key={o.value}
              ref={(el) => { refs.current[i] = el; }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={tabbable(i) ? 0 : -1}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                "h-11 rounded-full border px-5 text-[15px] font-semibold outline-none transition-[background-color,border-color,color,transform] duration-200 focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-[0.97]",
                selected ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white text-ink/75 hover:border-ink/40 hover:text-ink",
                error && !selected && "border-destructive/50",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </Group>
  );
}

export function CardChoice({ label, name, value, options, onChange, error }: Props) {
  const reduce = useReducedMotion();
  const { refs, onKeyDown, tabbable } = useRadioKeys(options, value, onChange);
  return (
    <Group label={label} name={name} error={error}>
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-3">
        {options.map((o, i) => {
          const selected = o.value === value;
          return (
            <motion.button
              key={o.value}
              ref={(el) => { refs.current[i] = el; }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={tabbable(i) ? 0 : -1}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              whileTap={reduce ? undefined : { scale: 0.98 }}
              className={cn(
                "relative flex items-center gap-3 rounded-2xl border p-3 text-left sm:gap-4 sm:p-4 outline-none transition-[background-color,border-color,box-shadow] duration-200 focus-visible:ring-4 focus-visible:ring-brand/30",
                selected ? "border-ink bg-white shadow-md shadow-ink/10" : "border-ink/15 bg-white hover:border-ink/40",
                error && !selected && "border-destructive/50",
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                  selected ? "border-brand bg-brand" : "border-ink/25 bg-white",
                )}
              >
                <AnimatePresence>
                  {selected && (
                    <motion.span
                      initial={reduce ? false : { scale: 0, rotate: -40 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 26 }}
                    >
                      <Check aria-hidden className="size-3.5 text-ink" strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span>
                <span className="block font-display text-xl leading-tight text-ink">{o.label}</span>
                {o.hint && <span className="mt-0.5 block text-sm text-ink/60">{o.hint}</span>}
              </span>
            </motion.button>
          );
        })}
      </div>
    </Group>
  );
}
