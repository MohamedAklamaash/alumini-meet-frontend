import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import Reveal from "./Reveal";
import { event, milestones } from "@/content/event";

const startYear = new Date(event.startsAt).getFullYear() - event.years;

export default function Journey() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 55%", "end 65%"] });
  const year = useTransform(scrollYProgress, (v) => Math.round(startYear + Math.min(1, Math.max(0, v)) * event.years));
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="journey" className="border-t border-white/10 bg-ink py-28 sm:py-40">
      <div className="mx-auto grid max-w-6xl gap-16 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand">02 / Special edition</p>
          <h2 className="mt-5 font-display text-5xl leading-[0.98] text-paper sm:text-7xl">
            {event.years} years of <span className="italic text-brand">{event.programme}.</span>
          </h2>
          <div className="mt-10 hidden lg:block">
            <motion.p className="font-display text-[8.5rem] leading-none text-paper tabular-nums">{year}</motion.p>
            <div className="mt-4 h-px w-full bg-white/15" aria-hidden>
              <motion.div style={{ width: reduce ? "100%" : bar }} className="h-px bg-brand" />
            </div>
            <p className="mt-3 font-mono text-xs uppercase tracking-[0.22em] text-paper/60">{startYear} to {startYear + event.years}</p>
          </div>
        </div>

        <ol ref={listRef} className="divide-y divide-white/10 border-y border-white/10">
          {milestones.map((m) => (
            <li key={m.offset} className="grid gap-6 py-10 sm:grid-cols-[5rem_1fr]">
              <Reveal y={0} x={-18}>
                <span className="font-display text-5xl italic text-brand tabular-nums">{String(m.offset).padStart(2, "0")}</span>
                <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.2em] text-paper/60">{startYear + m.offset}</span>
              </Reveal>
              <Reveal delay={0.08}>
                <h3 className="font-display text-3xl text-paper sm:text-4xl">{m.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-paper/65">{m.body}</p>
                <div className="mt-6 aspect-[16/10] overflow-hidden rounded-2xl border border-white/10">
                  <Img name={m.image} alt={m.title} sizes="(min-width:1024px) 40vw, 90vw" className="h-full w-full object-cover" />
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
