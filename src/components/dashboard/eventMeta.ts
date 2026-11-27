import { Armchair, BookHeart, Mic2, Music2, Sparkles } from "lucide-react"
import type { LucideIcon } from "lucide-react"

export const eventIcon = (eventName: string): LucideIcon => {
    const n = eventName.toLowerCase()
    if (n.includes("sing")) return Mic2
    if (n.includes("danc")) return Music2
    if (n.includes("chair")) return Armchair
    if (n.includes("memor")) return BookHeart
    return Sparkles
}

export const eventTitle = (eventName: string) => eventName.replace(/_/g, " ")

export const eyebrow = "font-mono text-xs uppercase tracking-[0.2em]"
export const card = "rounded-2xl border border-ink/10 bg-white"
export const ease = [0.22, 1, 0.36, 1] as const
