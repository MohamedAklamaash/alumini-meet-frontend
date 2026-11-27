import { useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Check, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { UseMutationResult } from "@tanstack/react-query"
import type { AxiosError } from "axios"
import { useApi } from "@/apis/useApi"
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import SongDialog from "./SongDialog"
import { ease, eventTitle } from "./eventMeta"

type ApiError = AxiosError<{ message: string }>
type SongBody = { songPreference?: string }

type Props = {
    eventId: string
    eventName: string
    joined: boolean
    askSong: boolean
    songPreference?: string | null
    onChanged: () => Promise<unknown> | void
    className?: string
}

const textLink =
    "rounded-md px-1 py-2 text-sm underline-offset-4 transition-colors hover:text-brand-deep hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep disabled:opacity-50"

export default function JoinAction({ eventId, eventName, joined, askSong, songPreference, onChanged, className }: Props) {
    const reduce = useReducedMotion()
    const [dialog, setDialog] = useState(false)
    const url = `${ApiEndpoints.REGISTER_EVENT}/${eventId}`
    const join = useApi<null, SongBody>(HttpMethod.POST, true, `join-${eventId}`, {
        url: `${url}/join`,
    }) as UseMutationResult<null, ApiError, SongBody, unknown>
    const save = useApi<null, Required<SongBody>>(HttpMethod.PATCH, true, `pref-${eventId}`, {
        url: `${url}/preference`,
    }) as UseMutationResult<null, ApiError, Required<SongBody>, unknown>
    const leave = useApi<null, void>(HttpMethod.DELETE, true, `leave-${eventId}`, {
        url: `${url}/leave`,
    }) as UseMutationResult<null, ApiError, void, unknown>
    const busy = join.isPending || leave.isPending || save.isPending
    const title = eventTitle(eventName)

    const doJoin = (song: string) =>
        join.mutate(song ? { songPreference: song } : {}, {
            onSuccess: async () => {
                await onChanged()
                setDialog(false)
                toast.success(`You are in for ${title}.`)
            },
            onError: (error) => {
                const msg = error.response?.data?.message
                if (msg === "User already joined the activity") {
                    onChanged()
                    setDialog(false)
                    toast.info("You are already in this one.")
                } else toast.error(msg || "We could not sign you up. Please try again.")
            },
        })

    const doSave = (song: string) =>
        save.mutate(
            { songPreference: song },
            {
                onSuccess: async () => {
                    await onChanged()
                    setDialog(false)
                    toast.success("Song saved.")
                },
                onError: (error) => toast.error(error.response?.data?.message || "We could not save your song."),
            },
        )

    const doLeave = () =>
        leave.mutate(undefined, {
            onSuccess: async () => {
                await onChanged()
                toast.success(`You have left ${title}.`)
            },
            onError: (error) => toast.error(error.response?.data?.message || "We could not remove you. Please try again."),
        })

    const fade = reduce
        ? {}
        : { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 }, transition: { duration: 0.2, ease } }

    return (
        <div className={cn("min-h-11", className)}>
            <AnimatePresence mode="wait" initial={false}>
                {joined ? (
                    <motion.div key="in" {...fade}>
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                            <p className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                                <motion.span
                                    initial={reduce ? false : { scale: 0.4 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                                    className="grid size-6 place-items-center rounded-full bg-brand text-ink"
                                >
                                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                                </motion.span>
                                You're in
                            </p>
                            <button type="button" onClick={doLeave} disabled={busy} className={cn(textLink, "text-ink/60")}>
                                {leave.isPending ? "Leaving" : "Leave"}
                                <span className="sr-only"> {title}</span>
                            </button>
                        </div>
                        {askSong && (
                            <p className="mt-1 flex items-baseline gap-2 text-sm text-ink/70">
                                {songPreference ? <span className="min-w-0 truncate">Your song: {songPreference}</span> : null}
                                <button type="button" onClick={() => setDialog(true)} className={cn(textLink, "py-1 font-semibold text-brand-deep")}>
                                    {songPreference ? "Edit" : "Add a song"}
                                    <span className="sr-only"> your song for {title}</span>
                                </button>
                            </p>
                        )}
                    </motion.div>
                ) : (
                    <motion.div key="out" {...fade}>
                        <Button variant="brand" onClick={() => (askSong ? setDialog(true) : doJoin(""))} disabled={busy} className="w-full sm:w-auto">
                            {join.isPending && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
                            {join.isPending ? "Joining" : "Join"}
                            <span className="sr-only"> {title}</span>
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>

            {askSong && (
                <SongDialog
                    open={dialog}
                    onOpenChange={setDialog}
                    eventTitle={title}
                    mode={joined ? "edit" : "join"}
                    initialSong={songPreference ?? ""}
                    busy={busy}
                    onSubmit={joined ? doSave : doJoin}
                    onSkip={joined ? undefined : () => doJoin("")}
                />
            )}
        </div>
    )
}
