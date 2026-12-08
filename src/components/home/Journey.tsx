import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { useEffect } from "react";
import Img from "./Img";
import Reveal from "./Reveal";
import TimelineDot from "./TimelineDot";
import { event, milestones } from "@/content/event";
import { imageUrl, mediumUrl } from "@/lib/images";
import type { Milestone } from "@/content/event";

const startYear = event.firstBatchYear;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const label = (m: Milestone) => String(m.offset).padStart(2, "0");

function Heading({ compact }: { compact?: boolean }) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand">02 / Special edition</p>
      <h2 className={`mt-4 font-display leading-[0.98] text-paper ${compact ? "text-4xl" : "mt-5 text-5xl sm:text-7xl"}`}>
        {event.years} years of <span className="italic text-brand">{event.programme}.</span>
      </h2>
      <p className={`max-w-md text-paper/70 ${compact ? "mt-3 text-[15px] leading-snug" : "mt-6 text-lg leading-relaxed"}`}>
        The first batch graduated in {startYear}. This July, it has been {event.years} years.
      </p>
    </div>
  );
}

function MilestoneList({ listRef, progress }: { listRef: React.RefObject<HTMLOListElement | null>; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const fill = useTransform(progress, (v) => clamp01(v));

  return (
    <ol ref={listRef} className="relative divide-y divide-white/10 border-y border-white/10 pl-8">
      <span aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-white/10" />
      <motion.span aria-hidden style={{ scaleY: reduce ? 1 : fill }} className="absolute bottom-0 left-0 top-0 w-px origin-top bg-brand" />
      {milestones.map((m) => (
        <li key={m.offset} className="relative grid gap-6 py-10 sm:grid-cols-[5rem_1fr]">
          <TimelineDot tone="dark" className="-left-8 top-[3.4rem] -translate-x-1/2" />
          <Reveal y={0} x={-18}>
            <span className="font-display text-5xl italic text-brand tabular-nums">{label(m)}</span>
            <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.2em] text-paper/60">{startYear + m.offset}</span>
          </Reveal>
          <Reveal delay={0.08}>
            <h3 className="font-display text-3xl text-paper sm:text-4xl">{m.title}</h3>
            <p className="mt-3 max-w-md leading-relaxed text-paper/70">{m.body}</p>
            <div className="mt-6 aspect-[16/10] overflow-hidden rounded-2xl border border-white/10">
              <Img name={m.image} alt={m.title} sizes="(min-width:1024px) 40vw, 90vw" className="h-full w-full object-cover" />
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

function Desktop() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 55%", "end 65%"] });
  const year = useTransform(scrollYProgress, (v) => Math.round(startYear + clamp01(v) * event.years));
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div className="mx-auto grid max-w-6xl gap-16 px-8 py-40 lg:grid-cols-[0.85fr_1.15fr]">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <Heading />
        <div className="mt-10">
          <motion.p className="font-display text-[8.5rem] leading-none text-paper tabular-nums">{year}</motion.p>
          <div className="mt-4 h-px w-full bg-white/15" aria-hidden>
            <motion.div style={{ width: reduce ? "100%" : bar }} className="h-px bg-brand" />
          </div>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.22em] text-paper/60">{startYear} to {startYear + event.years}</p>
        </div>
      </div>
      <MilestoneList listRef={listRef} progress={scrollYProgress} />
    </div>
  );
}

function StackCard({ m, index, pos }: { m: Milestone; index: number; pos: MotionValue<number> }) {
  const d = useTransform(pos, (v) => v - index);
  const y = useTransform(d, (v) => (v < 0 ? `${clamp01(-v) * 108}%` : `${-clamp01(v) * 5}%`));
  const scale = useTransform(d, (v) => 1 - clamp01(v) * 0.07);
  const dim = useTransform(d, (v) => clamp01(v) * 0.55);

  return (
    <motion.article
      style={{ y, scale, zIndex: index }}
      className="absolute inset-0 flex origin-top flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-2 will-change-transform"
    >
      <div className="relative min-h-0 flex-[1.15] overflow-hidden">
        <Img name={m.image} alt={m.title} medium className="h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-2 to-transparent" />
        <span className="absolute left-5 top-4 rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-paper">
          Year {label(m)}
        </span>
      </div>
      <div className="flex-1 px-5 pb-5 pt-1">
        <p className="font-display text-4xl italic leading-none text-brand tabular-nums">{startYear + m.offset}</p>
        <h3 className="mt-2 font-display text-2xl leading-tight text-paper">{m.title}</h3>
        <p className="mt-1.5 text-[15px] leading-snug text-paper/70">{m.body}</p>
      </div>
      <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink" />
    </motion.article>
  );
}

function Tick({ index, pos }: { index: number; pos: MotionValue<number> }) {
  const near = useTransform(pos, (v) => 1 - clamp01(Math.abs(v - index)));
  const opacity = useTransform(near, (v) => 0.25 + 0.75 * v);
  const scaleX = useTransform(near, (v) => 1 + v * 1.6);
  return <motion.span aria-hidden style={{ opacity, scaleX }} className="h-1 w-5 origin-left rounded-full bg-brand" />;
}

function MobileStack() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const pos = useTransform(scrollYProgress, [0, 1], [0, milestones.length - 1]);
  const year = useTransform(pos, (v) => startYear + milestones[Math.round(v)].offset);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        for (const m of milestones) {
          const img = new Image();
          img.src = mediumUrl(m.image) ?? imageUrl(m.image);
          void img.decode().catch(() => undefined);
        }
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ height: `${100 + (milestones.length - 1) * 75}svh` }} className="relative lg:hidden">
      <div className="sticky top-0 flex h-[100svh] flex-col px-5 pb-5 pt-[4.5rem]">
        <Heading compact />
        <div className="relative -mx-1 mt-5 min-h-0 flex-1 overflow-hidden px-1 pb-2">
          {milestones.map((m, i) => (
            <StackCard key={m.offset} m={m} index={i} pos={pos} />
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <motion.span className="font-display text-4xl leading-none text-paper tabular-nums">{year}</motion.span>
          <div className="flex items-center gap-1.5" aria-hidden>
            {milestones.map((m, i) => (
              <Tick key={m.offset} index={i} pos={pos} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileList() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 55%", "end 65%"] });
  return (
    <div className="space-y-12 px-5 py-24 lg:hidden">
      <Heading />
      <MilestoneList listRef={listRef} progress={scrollYProgress} />
    </div>
  );
}

export default function Journey() {
  const reduce = useReducedMotion();
  return (
    <section id="journey" className="border-t border-white/10 bg-ink">
      <div className="hidden lg:block"><Desktop /></div>
      {reduce ? <MobileList /> : <MobileStack />}
    </section>
  );
}
