import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, CalendarDays } from "lucide-react";
import Img from "./Img";
import Countdown from "./Countdown";
import SaveTheDate from "./SaveTheDate";
import { event } from "@/content/event";
import { galleryNames } from "@/lib/images";
import { scrollToId } from "@/lib/smooth";

const ease = [0.22, 1, 0.36, 1] as const;

const wall = [0, 1, 2].map((c) => galleryNames.filter((_, i) => i % 3 === c).slice(0, 6));

function Wall() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 right-[-8%] w-[62%] [perspective:1600px] max-lg:right-0 max-lg:w-full max-lg:opacity-30">
      <div className="absolute inset-0 flex justify-center gap-4 [mask-image:linear-gradient(to_right,transparent,black_35%)] [transform-style:preserve-3d] max-lg:[mask-image:none] [transform:rotateX(14deg)_rotateY(-20deg)_rotateZ(8deg)_scale(1.15)]">
        {wall.map((col, ci) => (
          <div key={ci} className="w-60 overflow-hidden max-md:w-40">
            <div className={`drift ${ci === 1 ? "down" : ""} flex flex-col gap-4`} style={{ "--drift-duration": `${70 + ci * 14}s` } as React.CSSProperties}>
              {[...col, ...col].map((n, i) => (
                <div key={i} className="aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/50">
                  <Img name={n} alt="" sizes="240px" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink to-transparent" />
    </div>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => el.classList.toggle("hero-paused", !entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const state = ready ? "show" : "hide";

  const item = (delay: number) => ({
    variants: { hide: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0 } },
    initial: "hide",
    animate: state,
    transition: { duration: 0.9, delay, ease },
  });

  return (
    <section id="top" ref={ref} className="relative isolate flex min-h-screen items-center overflow-hidden bg-ink text-paper">
      <Img name={event.heroImage} alt="" priority className="absolute inset-0 -z-20 h-full w-full object-cover opacity-20" />
      <Wall />
      <motion.div style={{ y, opacity: fade }} className="relative mx-auto w-full max-w-6xl px-5 pb-14 pt-28 sm:pt-32 sm:px-8">
        <motion.p {...item(0.1)} className="font-mono text-xs uppercase tracking-[0.28em] text-brand">
          {event.institution} / {event.dateLabel}
        </motion.p>

        <h1 className="mt-6 font-display text-[clamp(4rem,11vw,9.5rem)] leading-[0.88] text-paper">
          {["Alumni", "Meet"].map((w, i) => (
            <span key={w} className="block overflow-hidden pb-[0.1em]">
              <motion.span
                className={`block ${i === 1 ? "italic text-brand" : ""}`}
                initial={{ y: "110%" }}
                animate={{ y: ready ? 0 : "110%" }}
                transition={{ duration: 1.1, delay: 0.2 + i * 0.12, ease }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div {...item(0.6)} className="mt-7">
          <SaveTheDate />
        </motion.div>

        <motion.div {...item(0.7)} className="mt-7 inline-flex items-center gap-5 rounded-full border border-brand/40 bg-brand/10 py-2 pl-2 pr-6 backdrop-blur">
          <span className="grid size-14 place-items-center rounded-full bg-brand font-display text-3xl leading-none text-ink">{event.years}</span>
          <span className="text-sm leading-snug text-paper">
            <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-brand">Special edition</span>
            years of {event.programme}
          </span>
        </motion.div>

        <motion.p {...item(0.85)} className="mt-6 max-w-lg text-lg leading-relaxed text-paper/70">{event.tagline}</motion.p>

        <motion.div {...item(1)} className="mt-7 flex flex-wrap items-center gap-3">
          <Link to="/signup" viewTransition className="inline-flex h-12 items-center gap-2 rounded-full bg-paper px-7 font-semibold text-ink transition-transform hover:scale-[1.04] active:scale-95">
            Reserve your seat <ArrowRight className="size-4" aria-hidden />
          </Link>
          <a href="#schedule" onClick={(e) => { e.preventDefault(); scrollToId("schedule"); }} className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-6 font-medium text-paper transition-colors hover:border-brand hover:text-brand">
            <CalendarDays className="size-4" aria-hidden /> See the schedule
          </a>
        </motion.div>

        <motion.div {...item(1.15)} className="mt-10">
          <Countdown target={event.startsAt} />
        </motion.div>
      </motion.div>
    </section>
  );
}
