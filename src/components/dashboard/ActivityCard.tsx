import { useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import type { Event } from "@/apis/apis.interface"
import { cn } from "@/lib/utils"
import EventDialog from "./EventDialog"
import JoinAction from "./JoinAction"
import { card, ease, eventIcon, eventTitle } from "./eventMeta"

type Props = {
    index: number
    event: Pick<Event, "id" | "eventName" | "about" | "askSongPreference">
    joined: boolean
    songPreference?: string | null
    onChanged: () => Promise<unknown> | void
}

export default function ActivityCard({ index, event, joined, songPreference, onChanged }: Props) {
    const reduce = useReducedMotion()
    const Icon = eventIcon(event.eventName)
    const [details, setDetails] = useState(false)

    return (
        <motion.li
            layout={!reduce}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            whileHover={reduce ? undefined : { y: -4 }}
            transition={{ duration: 0.45, ease, delay: index * 0.07, layout: { duration: 0.3, ease } }}
            className={cn(
                card,
                "flex flex-col p-4 transition sm:p-6-[border-color,box-shadow,background-color] duration-300 hover:shadow-[0_18px_40px_-24px_rgba(27,26,29,0.35)]",
                joined && "border-brand/60 bg-brand/[0.06]",
            )}
        >
            <div className="flex items-start justify-between">
                <span
                    className={cn(
                        "grid size-10 place-items-center rounded-2xl sm:size-12 transition-colors duration-300",
                        joined ? "bg-brand text-ink" : "bg-ink text-brand",
                    )}
                >
                    <Icon className="size-5 sm:size-6" aria-hidden />
                </span>
                <span className="font-display text-2xl text-ink/25 sm:text-3xl lining-nums" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                </span>
            </div>
            <h3 className="mt-3 font-display text-2xl leading-tight sm:mt-5 sm:text-3xl text-ink">{eventTitle(event.eventName)}</h3>
            <p className="mt-1.5 flex-1 text-[15px] text-ink/70 sm:mt-2 sm:text-base">{event.about}</p>
            <button
                type="button"
                onClick={() => setDetails(true)}
                className="mt-1 inline-flex min-h-11 w-fit sm:mt-4 sm:min-h-0 items-center gap-1 rounded-md text-sm font-semibold text-brand-deep underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep"
            >
                Details <ArrowUpRight className="size-4" aria-hidden />
                <span className="sr-only"> about {eventTitle(event.eventName)}</span>
            </button>
            <div className="mt-2 border-t border-ink/10 pt-3 sm:mt-5 sm:pt-4">
                <JoinAction
                    eventId={event.id}
                    eventName={event.eventName}
                    joined={joined}
                    askSong={event.askSongPreference === true}
                    songPreference={songPreference}
                    onChanged={onChanged}
                />
            </div>
            <EventDialog open={details} onOpenChange={setDetails} event={event} joined={joined} songPreference={songPreference} onChanged={onChanged} />
        </motion.li>
    )
}
