import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { CalendarPlus, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import Reveal from "./Reveal";
import { publicDay, SPECIAL_BATCH_YEAR } from "@/content/event";
import type { ScheduleDay } from "@/content/event";
import { hasSession, useEmailSchedule, useSpecialSchedule } from "@/hooks/useSpecialSchedule";
import { googleCalendarUrl, SPECIAL_END } from "@/lib/calendar";

const ease = [0.22, 1, 0.36, 1] as const;

const toMinutes = (t: string): number | null => {
  const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(t);
  if (m) return (Number(m[1]) % 12 + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(m[2]);
  if (/morning/i.test(t)) return 9 * 60;
  if (/afternoon|rest of the day/i.test(t)) return 14 * 60;
  if (/evening/i.test(t)) return 18 * 60;
  return null;
};

const dayStarts = (items: ScheduleDay["items"]) => {
  const out: number[] = [];
  items.forEach((it, i) => {
    const prev = out[i - 1];
    const v = toMinutes(it.time.split(" to ")[0]) ?? (prev ?? 9 * 60) + 120;
    out.push(prev !== undefined && v <= prev ? prev + 60 : v);
  });
  return out;
};

const clockText = (total: number) => {
  const m = Math.round(total) % 1440;
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

function Clock({ hour, minute, label }: { hour?: MotionValue<number>; minute?: MotionValue<number>; label: React.RefObject<HTMLSpanElement | null> }) {
  return (
    <div className="flex items-center gap-4 md:flex-col md:gap-5">
      <div className="relative size-20 shrink-0 rounded-full bg-[#fbf6e8] shadow-[0_0_0_5px_#1c1b1d,0_14px_30px_-8px_rgba(0,0,0,0.45)] md:size-56 md:shadow-[0_0_0_8px_#1c1b1d,0_26px_50px_-14px_rgba(0,0,0,0.5)]">
        <svg viewBox="0 0 200 200" className="absolute inset-0" aria-hidden>
          {Array.from({ length: 60 }, (_, i) => (
            <line key={i} x1="100" y1={i % 5 ? 8 : 5} x2="100" y2={i % 5 ? 12 : 17} stroke="#1c1b1d" strokeWidth={i % 5 ? 0.8 : 2.2} transform={`rotate(${i * 6} 100 100)`} />
          ))}
          {[12, 3, 6, 9].map((n, i) => (
            <text key={n} x={[100, 176, 100, 24][i]} y={[44, 107, 170, 107][i]} textAnchor="middle" fontSize="20" className="fill-ink font-display">
              {n}
            </text>
          ))}
        </svg>
        <motion.div style={{ rotate: hour }} className="absolute inset-0">
          <span className="absolute left-1/2 top-[27%] h-[25%] w-[4px] -translate-x-1/2 rounded-full bg-ink md:w-[6px]" />
        </motion.div>
        <motion.div style={{ rotate: minute }} className="absolute inset-0">
          <span className="absolute left-1/2 top-[11%] h-[41%] w-[2px] -translate-x-1/2 rounded-full bg-brand-deep md:w-[3px]" />
        </motion.div>
        <span className="absolute left-1/2 top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-deep ring-2 ring-[#fbf6e8] md:size-3.5" />
      </div>
      <div className="md:text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink/50">The clock reads</p>
        <span ref={label} className="font-display text-3xl text-ink md:text-4xl" />
      </div>
    </div>
  );
}

function Timetable({ d }: { d: ScheduleDay }) {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const n = d.items.length;
  const starts = dayStarts(d.items);
  const mins = n > 1 ? starts : [starts[0], starts[0]];
  const stops = n > 1 ? starts.map((_, i) => i / (n - 1)) : [0, 1];
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const run = useTransform(scrollYProgress, [0.06, 0.94], [0, 1], { clamp: true });
  const minutes = useTransform(run, stops, mins);
  const minuteDeg = useTransform(minutes, (m) => m * 6);
  const hourDeg = useTransform(minutes, (m) => m * 0.5);
  const [active, setActive] = useState(0);

  useMotionValueEvent(run, "change", (v) => setActive(Math.min(n - 1, Math.floor(v * (n - 1) + 0.001))));
  useMotionValueEvent(minutes, "change", (m) => {
    if (label.current) label.current.textContent = clockText(m);
  });
  useEffect(() => {
    if (label.current) label.current.textContent = clockText(minutes.get());
  }, [minutes]);

  const card = (
    <div className="relative mx-auto w-full max-w-5xl -rotate-[0.4deg] overflow-hidden rounded-xl bg-[#f6efdc] shadow-[0_30px_70px_-30px_rgba(40,25,10,0.55),0_2px_0_rgba(255,255,255,0.6)_inset] [background-image:repeating-linear-gradient(to_bottom,transparent_0,transparent_35px,rgba(70,100,160,0.16)_35px,rgba(70,100,160,0.16)_36px)] sm:rounded-2xl">
      <span aria-hidden className="absolute inset-y-0 left-12 w-px bg-brand-deep/45 sm:left-20" />
      {[18, 50, 82].map((t) => (
        <span key={t} aria-hidden className="absolute left-3 size-3.5 rounded-full bg-paper-2 shadow-[inset_0_2px_3px_rgba(0,0,0,0.35)] sm:left-6 sm:size-4" style={{ top: `${t}%` }} />
      ))}

      <div className="grid gap-4 py-5 pl-16 pr-4 sm:gap-8 sm:py-10 sm:pl-28 sm:pr-10 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="md:order-2 md:self-center">
          <Clock hour={reduce ? undefined : hourDeg} minute={reduce ? undefined : minuteDeg} label={label} />
        </div>
        <div className="md:order-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-brand-deep">Time table &middot; {d.day}</p>
              <h3 className="mt-1 font-display text-4xl leading-none text-ink sm:text-6xl">{d.date}</h3>
              <p className="mt-2 font-display text-lg italic text-ink/70 sm:text-2xl">{d.title}</p>
            </div>
            <span className="mt-1 hidden shrink-0 rotate-6 rounded border-2 border-brand-deep/70 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-brand-deep/80 sm:block">
              Tentative
            </span>
          </div>
          <ol className="mt-5 sm:mt-8">
            {d.items.map((it, i) => {
              const on = i === active;
              const done = i < active;
              return (
                <li key={it.title} className="relative py-2 sm:py-3.5">
                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={{ scaleX: on ? 1 : 0 }}
                    transition={{ duration: 0.55, ease }}
                    className="absolute -inset-x-2 inset-y-1 origin-left -skew-x-3 rounded-sm bg-[#f4c95d]/55 mix-blend-multiply"
                  />
                  <div className={`relative grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-3 transition-opacity duration-500 sm:grid-cols-[7rem_minmax(0,1fr)] ${done ? "opacity-45" : ""}`}>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand-deep">Period {roman[i] ?? i + 1}</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-ink sm:text-sm">{it.time.split(" to ")[0]}</p>
                    </div>
                    <div>
                      <p className={`font-display text-xl leading-tight text-ink sm:text-2xl ${done ? "line-through decoration-brand-deep/50" : ""}`}>{it.title}</p>
                      <p className={`mt-0.5 text-sm leading-snug text-ink/70 sm:block sm:text-[15px] ${on ? "block" : "hidden"}`}>{it.note}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );

  if (reduce) return <div className="px-4 py-10 sm:px-8">{card}</div>;

  return (
    <div ref={ref} style={{ height: `${60 + n * 55}svh` }} className="relative">
      <div className="sticky top-0 flex h-svh [align-items:safe_center] px-3 pb-4 pt-[4.5rem] sm:px-8 sm:pt-16">{card}</div>
    </div>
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
    <section id="schedule" className="bg-paper-2 pt-14 sm:pt-40">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <Reveal className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand-deep">03 / Schedule</p>
          {special && (
            <p className="mt-4 inline-block rounded-full bg-brand-deep px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-paper">
              Special edition batch, class of {SPECIAL_BATCH_YEAR}
            </p>
          )}
          <h2 className="mx-auto mt-5 max-w-3xl font-display text-5xl leading-[0.98] text-ink sm:text-7xl">
            {special ? "Three days, " : "One day, "}
            <span className="italic text-brand-deep">one reunion.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink/70">
            {special
              ? "As part of the special edition batch, this is your extended programme. Timings and places may shift, and we will email you any change."
              : "This is the tentative plan for the day. Timings may shift, and registered alumni will get the final version by email."}
          </p>
          {special && query.data?.arrivalNote && <p className="mx-auto mt-3 max-w-xl text-ink/70">{query.data.arrivalNote}</p>}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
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

      </div>
      <div className="mt-6 sm:mt-10">
        {days.map((d) => (
          <Timetable key={d.day} d={d} />
        ))}
      </div>
    </section>
  );
}
