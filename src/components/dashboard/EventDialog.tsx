import { CalendarDays, MapPin } from "lucide-react"
import { Link } from "react-router-dom"
import type { Event } from "@/apis/apis.interface"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { event as reunion } from "@/content/event"
import JoinAction from "./JoinAction"
import { eventIcon, eventTitle } from "./eventMeta"

type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
    event: Pick<Event, "id" | "eventName" | "about" | "askSongPreference">
    joined: boolean
    songPreference?: string | null
    onChanged: () => Promise<unknown> | void
}

export default function EventDialog({ open, onOpenChange, event, joined, songPreference, onChanged }: Props) {
    const Icon = eventIcon(event.eventName)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <span className="grid size-16 place-items-center rounded-3xl bg-ink text-brand">
                    <Icon className="size-8" aria-hidden />
                </span>
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-brand-deep">Activity</p>
                <DialogTitle className="mt-1 font-display text-4xl leading-tight sm:text-5xl">{eventTitle(event.eventName)}</DialogTitle>
                <DialogDescription className="mt-4 text-lg leading-relaxed text-ink/75">{event.about}</DialogDescription>

                <div className="mt-7 grid gap-3 rounded-2xl border border-ink/10 bg-white p-5 text-sm sm:grid-cols-2">
                    <p className="flex items-center gap-2.5 text-ink/80">
                        <CalendarDays className="size-5 shrink-0 text-brand-deep" aria-hidden /> {reunion.dateLabel}
                    </p>
                    <p className="flex items-center gap-2.5 text-ink/80">
                        <MapPin className="size-5 shrink-0 text-brand-deep" aria-hidden /> {reunion.venue}
                    </p>
                    <Link to={{ pathname: "/", hash: "#schedule" }} onClick={() => onOpenChange(false)} className="font-semibold text-brand-deep underline-offset-4 hover:underline sm:col-span-2">
                        See the full schedule
                    </Link>
                </div>

                <div className="mt-6 border-t border-ink/10 pt-5">
                    <JoinAction
                        eventId={event.id}
                        eventName={event.eventName}
                        joined={joined}
                        askSong={event.askSongPreference === true}
                        songPreference={songPreference}
                        onChanged={onChanged}
                    />
                </div>
            </DialogContent>
        </Dialog>
    )
}
