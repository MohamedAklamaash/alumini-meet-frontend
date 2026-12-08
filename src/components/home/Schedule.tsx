import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Reveal from "./Reveal";
import TimelineDot from "./TimelineDot";
import { arrivalNote, schedule } from "@/content/event";
import type { ScheduleDay } from "@/content/event";

const ease = [0.22, 1, 0.36, 1] as const;

function DayTimeline({ items }: { items: ScheduleDay["items"] }) {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 78%", "end 62%"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <ul ref={ref} className="relative mt-5 space-y-5 pl-6 sm:mt-7 sm:space-y-6">
      <span aria-hidden className="absolute bottom-1 left-[4px] top-1 w-px bg-ink/15" />
      <motion.span
        aria-hidden
        style={{ scaleY: reduce ? 1 : fill }}
        className="absolute bottom-1 left-[4px] top-1 w-px origin-top bg-brand-deep"
      />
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

export default function Schedule() {
  return (
    <section id="schedule" className="bg-paper-2 py-14 sm:py-40">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand-deep">03 / Schedule</p>
          <h2 className="mt-5 max-w-3xl font-display text-5xl leading-[0.98] text-ink sm:text-7xl">
            Three days, <span className="italic text-brand-deep">one reunion.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">
            This is the tentative plan. Timings and places may shift, and registered alumni will get the final version by email.
          </p>
          <p className="mt-3 max-w-xl text-ink/70">{arrivalNote}</p>
        </Reveal>

        <ol className="mt-8 grid gap-4 sm:mt-14 sm:gap-5 lg:grid-cols-3">
          {schedule.map((d, i) => (
            <Reveal key={d.day} delay={i * 0.08} className="h-full">
              <li className="flex h-full flex-col rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand-deep">{d.day}</p>
                <p className="mt-1 font-display text-5xl text-ink">{d.date}</p>
                <h3 className="mt-2 font-display text-2xl italic text-ink/80">{d.title}</h3>
                <DayTimeline items={d.items} />
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
