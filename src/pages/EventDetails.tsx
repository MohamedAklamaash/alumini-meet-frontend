import { Link, useParams } from "react-router-dom"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react"
import type { UseQueryResult } from "@tanstack/react-query"
import { useApi } from "@/apis/useApi"
import { ApiEndpoints, HttpMethod } from "@/apis/apis.enum"
import type { Event, GetUserActivitiesResponse } from "@/apis/apis.interface"
import AppHeader from "@/components/shared/AppHeader"
import JoinAction from "@/components/dashboard/JoinAction"
import { card, ease, eventIcon, eventTitle, eyebrow } from "@/components/dashboard/eventMeta"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { event as reunion } from "@/content/event"
import { cn } from "@/lib/utils"

export default function EventDetails() {
  const { eventId } = useParams<{ eventId: string }>()
  const reduce = useReducedMotion()

  const query = useApi<Event>(HttpMethod.GET, true, `event-${eventId}`, {
    url: `${ApiEndpoints.GET_EVENT_DETAILS}/${eventId}`,
  }) as UseQueryResult<Event, Error>
  const activities = useApi<GetUserActivitiesResponse>(HttpMethod.GET, true, "getUserActivities", {
    url: ApiEndpoints.GET_USER_ACTIVITIES,
  }) as UseQueryResult<GetUserActivitiesResponse, Error>

  const event = query.data
  const mine = activities.data?.joinedActivities.find((a) => a.event.id === eventId)
  const joined = !!mine
  const Icon = event ? eventIcon(event.eventName) : null

  return (
    <div className="min-h-screen bg-paper text-ink">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-4 py-3 sm:px-8 sm:py-14">
        <Link
          to="/dashboard"
          className={cn(eyebrow, "inline-flex min-h-11 items-center gap-2 rounded-md text-ink/60 hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep")}
        >
          <ArrowLeft className="size-4" aria-hidden /> All activities
        </Link>

        {query.isLoading && (
          <div role="status" aria-label="Loading event" className="mt-2 grid gap-6 sm:mt-6 sm:gap-10 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-4 sm:space-y-5">
              <Skeleton className="size-20 rounded-3xl bg-ink/10" />
              <Skeleton className="h-14 w-3/4 bg-ink/10" />
              <Skeleton className="h-5 w-full bg-ink/10" />
              <Skeleton className="h-5 w-5/6 bg-ink/10" />
              <Skeleton className="h-12 w-40 rounded-full bg-ink/10" />
            </div>
            <Skeleton className="h-48 rounded-2xl bg-ink/10" />
          </div>
        )}

        {query.isError && (
          <div role="alert" className="mt-2 rounded-2xl border border-destructive/30 bg-white px-6 py-8 sm:mt-6 sm:py-14 text-center">
            <p className="font-display text-3xl">We could not load this activity</p>
            <p className="mx-auto mt-1 max-w-sm text-ink/70">It may have been removed, or your connection dropped.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={() => query.refetch()}>Try again</Button>
              <Button variant="ghost" asChild>
                <Link to="/dashboard">Back to dashboard</Link>
              </Button>
            </div>
          </div>
        )}

        {event && Icon && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="mt-2 grid gap-6 sm:mt-6 sm:gap-10 lg:grid-cols-[1fr_20rem] lg:gap-14"
          >
            <div>
              <span className="grid size-14 place-items-center rounded-2xl bg-ink text-brand sm:size-20 sm:rounded-3xl">
                <Icon className="size-7 sm:size-9" aria-hidden />
              </span>
              <p className={cn(eyebrow, "mt-4 text-brand-deep sm:mt-8")}>Activity</p>
              <h1 className="mt-1 font-display text-4xl leading-[1.05] text-ink sm:mt-2 sm:text-7xl">{eventTitle(event.eventName)}</h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed sm:mt-6 sm:text-lg text-ink/70">{event.about}</p>

              <div className={cn(card, "mt-4 max-w-md p-4 sm:mt-8 sm:p-5")}>
                {activities.isLoading ? (
                  <Skeleton className="h-11 w-40 rounded-full bg-ink/10" />
                ) : activities.isError ? (
                  <p className="text-sm text-ink/70">
                    We could not check your registration.{" "}
                    <button onClick={() => activities.refetch()} className="font-semibold text-brand-deep underline">
                      Try again
                    </button>
                  </p>
                ) : (
                  <JoinAction
                    eventId={event.id}
                    eventName={event.eventName}
                    joined={joined}
                    askSong={event.askSongPreference === true}
                    songPreference={mine?.songPreference}
                    onChanged={() => activities.refetch()}
                  />
                )}
              </div>
            </div>

            <aside className={cn(card, "h-fit p-4 sm:p-6")} aria-labelledby="when-where">
              <h2 id="when-where" className={cn(eyebrow, "text-brand-deep")}>When and where</h2>
              <ul className="mt-3 space-y-3 text-ink sm:mt-5 sm:space-y-4">
                <li className="flex gap-3">
                  <CalendarDays className="mt-0.5 size-5 shrink-0 text-brand-deep" aria-hidden />
                  <span className="font-semibold">{reunion.dateLabel}</span>
                </li>
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-brand-deep" aria-hidden />
                  <span>{reunion.venue}</span>
                </li>
              </ul>
              <Link
                to="/#schedule"
                className="mt-1 inline-flex min-h-11 items-center gap-1.5 sm:mt-6 rounded-md text-sm font-semibold text-brand-deep underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep"
              >
                See the schedule <ArrowRight className="size-4" aria-hidden />
              </Link>
            </aside>
          </motion.div>
        )}
      </main>
    </div>
  )
}
