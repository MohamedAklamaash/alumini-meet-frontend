import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { Loader2, Music2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
    eventTitle: string
    mode: "join" | "edit"
    initialSong: string
    busy: boolean
    onSubmit: (song: string) => void
    onSkip?: () => void
}

export default function SongDialog({ open, onOpenChange, eventTitle, mode, initialSong, busy, onSubmit, onSkip }: Props) {
    const [song, setSong] = useState(initialSong)

    useEffect(() => {
        if (open) setSong(initialSong)
    }, [open, initialSong])

    const submit = (e: FormEvent) => {
        e.preventDefault()
        onSubmit(song.trim())
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <span className="grid size-12 place-items-center rounded-2xl bg-ink text-brand">
                    <Music2 className="size-6" aria-hidden />
                </span>
                <DialogTitle className="mt-5 font-display text-3xl leading-tight">
                    {mode === "join" ? `Join ${eventTitle}` : "Your song"}
                </DialogTitle>
                <DialogDescription className="mt-2 text-ink/70">
                    Any song you would love to hear or dance to? It helps us plan the playlist. Completely optional.
                </DialogDescription>
                <form onSubmit={submit} className="mt-6 space-y-5">
                    <div className="space-y-1.5">
                        <label htmlFor="song-pref" className="block text-sm font-semibold">Song and artist</label>
                        <input
                            id="song-pref"
                            value={song}
                            onChange={(e) => setSong(e.target.value)}
                            maxLength={120}
                            autoFocus
                            autoComplete="off"
                            placeholder="For example, Kun Faya Kun, A.R. Rahman"
                            className="h-12 w-full rounded-xl border border-border bg-white px-4 text-base outline-none transition-[border-color,box-shadow] placeholder:text-ink/35 focus:border-brand-deep focus:ring-4 focus:ring-brand/25"
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" variant="brand" size="lg" disabled={busy}>
                            {busy && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
                            {mode === "join" ? "Join" : "Save"}
                        </Button>
                        {mode === "join" && onSkip ? (
                            <button type="button" onClick={onSkip} disabled={busy} className="rounded-md px-2 py-2 text-sm font-semibold text-ink/70 underline-offset-4 hover:text-brand-deep hover:underline disabled:opacity-50">
                                Skip and join
                            </button>
                        ) : (
                            <button type="button" onClick={() => onOpenChange(false)} className="rounded-md px-2 py-2 text-sm font-semibold text-ink/70 underline-offset-4 hover:text-brand-deep hover:underline">
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
