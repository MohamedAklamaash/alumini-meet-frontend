import { motion, useReducedMotion } from "framer-motion"
import { CalendarDays, MapPin } from "lucide-react"
import { event } from "@/content/event"
import { firstName } from "@/lib/names"
import { eyebrow, ease } from "./eventMeta"

const daysToGo = () => Math.max(0, Math.ceil((new Date(event.startsAt).getTime() - Date.now()) / 86_400_000))

export default function Greeting({ name, children }: { name?: string; children: React.ReactNode }) {
    const reduce = useReducedMotion()
    const days = daysToGo()
    const first = firstName(name)

    return (
        <section className="grain relative bg-ink py-12 sm:py-20">
            <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16">
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease }}
                >
                    <p className={`${eyebrow} text-brand`}>Welcome back</p>
                    <h1 className="mt-4 font-display text-6xl leading-[0.95] text-paper sm:text-8xl">
                        {first ? (
                            <>
                                Hi <span className="italic text-brand">{first}.</span>
                            </>
                        ) : (
                            <span className="italic text-brand">Welcome.</span>
                        )}
                    </h1>
                    <div className="mt-8 inline-flex max-w-full flex-col gap-3 rounded-2xl border border-paper/15 bg-paper/[0.06] p-4 text-paper sm:p-5">
                        <p className="flex items-center gap-2.5 text-sm">
                            <CalendarDays className="size-4 shrink-0 text-brand" aria-hidden />
                            <span>{event.dateLabel}</span>
                            <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold text-ink">
                                {days === 0 ? "It is here" : `${days} ${days === 1 ? "day" : "days"} to go`}
                            </span>
                        </p>
                        <p className="flex items-start gap-2.5 text-sm text-paper/80">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                            {event.venue}
                        </p>
                    </div>
                </motion.div>
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease, delay: 0.12 }}
                >
                    {children}
                </motion.div>
            </div>
        </section>
    )
}
