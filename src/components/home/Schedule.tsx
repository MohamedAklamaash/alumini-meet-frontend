import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CalendarPlus, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import Reveal from "./Reveal";
import TimelineDot from "./TimelineDot";
import { publicDay, SPECIAL_BATCH_YEAR } from "@/content/event";
import type { ScheduleDay } from "@/content/event";
import { hasSession, useEmailSchedule, useSpecialSchedule } from "@/hooks/useSpecialSchedule";
import { googleCalendarUrl, SPECIAL_END } from "@/lib/calendar";

const ease = [0.22, 1, 0.36, 1] as const;

function DayTimeline({ items }: { items: ScheduleDay["items"] }) {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 78%", "end 62%"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <ul ref={ref} className="relative mt-5 space-y-5 pl-6 sm:mt-7 sm:space-y-6">
      <span aria-hidden className="absolute bottom-1 left-[4px] top-1 w-px bg-ink/15" />
      <motion.span aria-hidden style={{ scaleY: reduce ? 1 : fill }} className="absolute bottom-1 left-[4px] top-1 w-px origin-top bg-brand-deep" />
      {items.map((it, i) => (
        <motion.li
          key={it.title}
          className="relative"
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.55, ease, delay: i * 0.07 }}
        >
          <TimelineDot delay={i * 0.07} className="-left-6 top-1.5" />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">{it.time}</p>
          <p className="mt-1 font-semibold text-ink">{it.title}</p>
          <p className="mt-1 leading-relaxed text-ink/70">{it.note}</p>
        </motion.li>
      ))}
    </ul>
  );
}

function DayCard({ d, index }: { d: ScheduleDay; index: number }) {
  return (
    <Reveal delay={index * 0.08} className="h-full">
      <li className="flex h-full flex-col rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand-deep">{d.day}</p>
        <p className="mt-1 font-display text-5xl text-ink">{d.date}</p>
        <h3 className="mt-2 font-display text-2xl italic text-ink/80">{d.title}</h3>
        <DayTimeline items={d.items} />
      </li>
    </Reveal>
  );
}

export default function Schedule() {
  const signedIn = hasSession();
  const query = useSpecialSchedule();
  const email = useEmailSchedule();
  const special = query.data?.special === true;
  const days = special ? query.data!.days : [publicDay];

  const sendEmail = () =>
    email.mutate(undefined, {
      onSuccess: (r) => toast.success(r.message),
      onError: () => toast.error("We could not send the email. Please try again in a minute."),
    });

  return (
    <section id="schedule" className="bg-paper-2 py-14 sm:py-40">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand-deep">03 / Schedule</p>
          {special && (
            <p className="mt-4 inline-block rounded-full bg-brand-deep px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-paper">
              Special edition batch, class of {SPECIAL_BATCH_YEAR}
            </p>
          )}
          <h2 className="mt-5 max-w-3xl font-display text-5xl leading-[0.98] text-ink sm:text-7xl">
            {special ? "Three days, " : "One day, "}
            <span className="italic text-brand-deep">one reunion.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">
            {special
              ? "As part of the special edition batch, this is your extended programme. Timings and places may shift, and we will email you any change."
              : "This is the tentative plan for the day. Timings may shift, and registered alumni will get the final version by email."}
          </p>
          {special && query.data?.arrivalNote && <p className="mt-3 max-w-xl text-ink/70">{query.data.arrivalNote}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href={googleCalendarUrl(special ? { endDate: SPECIAL_END, special: true } : undefined)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-paper transition-transform hover:scale-[1.03] active:scale-95"
            >
              <CalendarPlus className="size-4" aria-hidden /> {special ? "Add 17 to 19 July to Google Calendar" : "Add to Google Calendar"}
            </a>
            {signedIn ? (
              <button
                type="button"
                onClick={sendEmail}
                disabled={email.isPending}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:bg-paper disabled:opacity-60"
              >
                {email.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Mail className="size-4" aria-hidden />}
                Email me the schedule and invite
              </button>
            ) : (
              <p className="text-sm text-ink/65">
                Graduated in {SPECIAL_BATCH_YEAR}? <Link to="/signin" className="font-semibold text-brand-deep underline-offset-4 hover:underline">Sign in</Link> to see your batch's extended programme.
              </p>
            )}
          </div>
        </Reveal>

        <ol className={special ? "mt-8 grid gap-4 sm:mt-14 sm:gap-5 lg:grid-cols-3" : "mt-8 grid gap-4 sm:mt-14 lg:max-w-2xl"}>
          {days.map((d, i) => (
            <DayCard key={d.day} d={d} index={i} />
          ))}
        </ol>
      </div>
    </section>
  );
}
