import { useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { AlertCircle, ArrowRight, CalendarDays, MapPin } from "lucide-react"
import type { UseQueryResult } from "@tanstack/react-query"
import { useApi } from "@/apis/useApi"
import { HttpMethod, ApiEndpoints } from "@/apis/apis.enum"
import type { GetAllEventsResponse, GetUserActivitiesResponse } from "@/apis/apis.interface"
import AppHeader from "@/components/shared/AppHeader"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import ActivityCard from "@/components/dashboard/ActivityCard"
import Checklist from "@/components/dashboard/Checklist"
import type { Step } from "@/components/dashboard/Checklist"
import Greeting from "@/components/dashboard/Greeting"
import { card, eyebrow } from "@/components/dashboard/eventMeta"
import { event as reunion } from "@/content/event"
import { useMyProfile } from "@/hooks/useMyProfile"
import { cn } from "@/lib/utils"

function SectionHead({ label, title, children }: { label: string; title: React.ReactNode; children?: React.ReactNode }) {
    return (
        <div className="mb-4 flex flex-wrap items-end sm:mb-8 justify-between gap-x-8 gap-y-2">
            <div>
                <p className={cn(eyebrow, "text-brand-deep")}>{label}</p>
                <h2 className="mt-1 font-display text-3xl leading-tight text-ink sm:mt-2 sm:text-5xl">{title}</h2>
            </div>
            {children}
        </div>
    )
}

function CardSkeletons() {
    return (
        <div role="status" aria-label="Loading activities" className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
                <div key={i} className={cn(card, "space-y-3 p-4 sm:space-y-4 sm:p-6")}>
                    <Skeleton className="size-12 rounded-2xl bg-ink/10" />
                    <Skeleton className="h-7 w-3/4 bg-ink/10" />
                    <Skeleton className="h-4 w-full bg-ink/10" />
                    <Skeleton className="h-4 w-2/3 bg-ink/10" />
                    <Skeleton className="h-10 w-24 rounded-full bg-ink/10" />
                </div>
            ))}
        </div>
    )
}

export default function Dashboard() {
    const { hash } = useLocation()
    const profile = useMyProfile()
    const events = useApi<GetAllEventsResponse>(HttpMethod.GET, true, "getAllEvents", {
        url: ApiEndpoints.GET_ALL_EVENTS,
    }) as UseQueryResult<GetAllEventsResponse, Error>
    const activities = useApi<GetUserActivitiesResponse>(HttpMethod.GET, true, "getUserActivities", {
        url: ApiEndpoints.GET_USER_ACTIVITIES,
    }) as UseQueryResult<GetUserActivitiesResponse, Error>

    const loading = events.isLoading || activities.isLoading
    const failed = events.isError || activities.isError
    const joined = activities.data?.joinedActivities ?? []
    const prefs = new Map(joined.map((a) => [a.event.id, a.songPreference]))
    const joinedIds = new Set(joined.map((a) => a.event.id))
    const refreshActivities = () => activities.refetch()
    const retry = () => {
        events.refetch()
        activities.refetch()
    }

    useEffect(() => {
        if (!hash || loading) return
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, [hash, loading])

    const steps: Step[] = [
        { id: "profile", label: "Complete your profile", cta: "Complete your profile", done: !!profile.data?.isCompleted, to: "/profile-update" },
        { id: "join", label: "Join at least one activity", cta: "Pick your activities", done: joined.length > 0, href: "#activities" },
    ]

    return (
        <div className="min-h-screen bg-paper text-ink">
            <AppHeader />

            <Greeting name={profile.data?.name}>
                <Checklist steps={steps} loading={profile.isLoading || activities.isLoading} />
            </Greeting>

            <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:space-y-28 sm:px-8 sm:py-20">
                <section id="activities" className="scroll-mt-24">
                    <SectionHead label="Activities" title={<>Pick your <span className="italic text-brand-deep">moments.</span></>}>
                        {!loading && !failed && (
                            <p className="text-ink/70" aria-live="polite">
                                You have joined <span className="font-display text-xl text-ink lining-nums">{joined.length}</span> of{" "}
                                <span className="font-display text-xl text-ink lining-nums">{events.data?.length ?? 0}</span>
                            </p>
                        )}
                    </SectionHead>
                    {failed ? (
                        <div role="alert" className="rounded-2xl border border-destructive/30 bg-white px-6 py-8 text-center sm:py-14">
                            <AlertCircle className="mx-auto size-7 text-destructive" aria-hidden />
                            <p className="mt-4 font-display text-3xl">We could not load your dashboard</p>
                            <p className="mx-auto mt-1 max-w-sm text-ink/70">Check your connection and try again.</p>
                            <Button onClick={retry} className="mt-6">Try again</Button>
                        </div>
                    ) : loading ? (
                        <CardSkeletons />
                    ) : events.data?.length ? (
                        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                            {[...events.data].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((event, i) => (
                                <ActivityCard
                                    key={event.id}
                                    index={i}
                                    event={event}
                                    joined={joinedIds.has(event.id)}
                                    songPreference={prefs.get(event.id)}
                                    onChanged={refreshActivities}
                                />
                            ))}
                        </ul>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-ink/25 px-6 py-8 text-center sm:py-14">
                            <CalendarDays className="mx-auto size-7 text-brand-deep" aria-hidden />
                            <p className="mt-4 font-display text-3xl">Activities are coming soon</p>
                            <p className="mx-auto mt-1 max-w-sm text-ink/70">Check back shortly. We will list them here as soon as they are set.</p>
                        </div>
                    )}
                </section>

                <section aria-labelledby="when-where" className="flex flex-col gap-2 rounded-3xl bg-ink p-4 text-paper sm:gap-4 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                    <div>
                        <h2 id="when-where" className={cn(eyebrow, "text-brand")}>When and where</h2>
                        <p className="mt-1 font-display text-2xl leading-tight sm:mt-2 sm:text-3xl">{reunion.dateLabel}</p>
                        <p className="mt-1 flex items-center gap-2 text-paper/70">
                            <MapPin className="size-4 shrink-0 text-brand" aria-hidden /> {reunion.venue}
                        </p>
                    </div>
                    <Link
                        to="/#schedule"
                        className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-paper underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                    >
                        See the full schedule <ArrowRight className="size-4" aria-hidden />
                    </Link>
                </section>
            </main>
        </div>
    )
}
