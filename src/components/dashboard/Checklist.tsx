import { Link } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Check, PartyPopper } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ease, eyebrow } from "./eventMeta"

export type Step = { id: string; label: string; cta: string; done: boolean; to?: string; href?: string }

const R = 26
const C = 2 * Math.PI * R

function StepLabel({ step }: { step: Step }) {
    const cls =
        "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep"
    if (step.done) return <span className="text-ink/60 line-through decoration-ink/30">{step.label}</span>
    if (step.to)
        return (
            <Link to={step.to} className={cn(cls, "font-semibold text-ink underline-offset-4 hover:underline")}>
                {step.label}
            </Link>
        )
    return (
        <a href={step.href} className={cn(cls, "font-semibold text-ink underline-offset-4 hover:underline")}>
            {step.label}
        </a>
    )
}

export default function Checklist({ steps, loading }: { steps: Step[]; loading: boolean }) {
    const next = steps.find((s) => !s.done)
    const reduce = useReducedMotion()
    const doneCount = steps.filter((s) => s.done).length
    const allDone = !loading && doneCount === steps.length
    const progress = loading ? 0 : doneCount / steps.length

    return (
        <div className="rounded-3xl bg-paper p-4 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:p-7">
            <div className="flex items-center gap-4 sm:gap-5">
                <div className="relative size-14 shrink-0 sm:size-16">
                    <svg viewBox="0 0 64 64" className="size-full -rotate-90" aria-hidden>
                        <circle cx="32" cy="32" r={R} fill="none" strokeWidth="6" className="stroke-ink/10" />
                        <motion.circle
                            cx="32"
                            cy="32"
                            r={R}
                            fill="none"
                            strokeWidth="6"
                            strokeLinecap="round"
                            className="stroke-brand-deep"
                            strokeDasharray={C}
                            initial={{ strokeDashoffset: C }}
                            animate={{ strokeDashoffset: C * (1 - progress) }}
                            transition={reduce ? { duration: 0 } : { duration: 0.8, ease }}
                        />
                    </svg>
                    <span className="absolute inset-0 grid place-items-center font-display text-xl lining-nums">
                        {loading ? "" : `${doneCount}/${steps.length}`}
                    </span>
                </div>
                <div>
                    <p className={cn(eyebrow, "text-brand-deep")}>Your reunion checklist</p>
                    <p className="mt-1 font-display text-xl leading-tight sm:text-2xl">
                        {allDone ? "You're all set." : "A few small steps."}
                    </p>
                </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
                {allDone ? (
                    <motion.p
                        key="done"
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease }}
                        className="mt-3 flex items-start gap-3 rounded-2xl bg-brand/20 p-3 sm:mt-5 sm:p-4 text-sm text-ink"
                    >
                        <PartyPopper className="mt-0.5 size-5 shrink-0 text-brand-deep" aria-hidden />
                        Profile done, activities picked. See you on 17 July.
                    </motion.p>
                ) : (
                    <motion.ol key="steps" exit={{ opacity: 0 }} className="mt-2 space-y-0 sm:mt-5 sm:space-y-1">
                        {steps.map((step, i) => (
                            <motion.li
                                key={step.id}
                                initial={reduce ? false : { opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.35, ease, delay: 0.25 + i * 0.08 }}
                                className="flex min-h-11 items-center gap-3 text-sm"
                            >
                                <motion.span
                                    animate={{ scale: step.done ? [1, 1.25, 1] : 1 }}
                                    transition={{ duration: 0.4 }}
                                    className={cn(
                                        "grid size-6 shrink-0 place-items-center rounded-full border text-xs font-semibold",
                                        step.done ? "border-brand-deep bg-brand-deep text-paper" : "border-ink/25 text-ink/60",
                                    )}
                                >
                                    {step.done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : i + 1}
                                </motion.span>
                                <StepLabel step={step} />
                                {step.done && <span className="sr-only">(done)</span>}
                            </motion.li>
                        ))}
                    </motion.ol>
                )}
            </AnimatePresence>

            {!loading && (
                <Button variant="brand" size="lg" asChild className="mt-2 w-full sm:mt-4">
                    {next ? (
                        next.to ? <Link to={next.to}>{next.cta}</Link> : <a href={next.href}>{next.cta}</a>
                    ) : (
                        <Link to="/#schedule">You're all set, see the schedule</Link>
                    )}
                </Button>
            )}
        </div>
    )
}
