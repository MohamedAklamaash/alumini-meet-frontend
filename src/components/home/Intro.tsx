import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { event } from "@/content/event";
import { galleryNames, imageUrl, smallUrl } from "@/lib/images";

const KEY = "intro-seen";

export function shouldPlayIntro() {
  if (typeof window === "undefined") return false;
  if (window.location.search.includes("intro=1")) return true;
  if (window.location.hash) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (navigator.webdriver || /bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent)) return false;
  try { return sessionStorage.getItem(KEY) !== "1"; } catch { return false; }
}

const cards = galleryNames.slice(0, 24).map((name, i, all) => {
  const angle = (i / all.length) * Math.PI * 2 + (i % 2) * 0.35;
  const radius = 20 + ((i * 7) % 6) * 5;
  return {
    name,
    x: Math.round(Math.cos(angle) * radius * 1.6),
    y: Math.round(Math.sin(angle) * radius),
    tilt: ((i * 37) % 17) - 8,
    delay: (i * 0.06).toFixed(2),
  };
});

const src = (name: string) => smallUrl(name) ?? imageUrl(name);

function Flythrough() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 [perspective:900px] [perspective-origin:50%_50%]">
      <div className="absolute inset-0 [transform-style:preserve-3d]">
        {cards.map((c) => (
          <img
            key={c.name}
            src={src(c.name)}
            alt=""
            width={240}
            height={320}
            decoding="async"
            className="fly-card absolute left-1/2 top-1/2 aspect-[3/4] w-[clamp(120px,15vw,220px)] rounded-xl border border-white/15 object-cover shadow-2xl shadow-black/60"
            style={{ "--x": `${c.x}vw`, "--y": `${c.y}vh`, "--tilt": `${c.tilt}deg`, animationDelay: `${c.delay}s` } as React.CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}

export default function Intro({ onReveal }: { onReveal: () => void }) {
  const [open, setOpen] = useState(shouldPlayIntro);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!open) { onReveal(); return; }
    document.documentElement.style.overflow = "hidden";
    const controls = animate(0, event.years, {
      duration: 2,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => setTimeout(() => setOpen(false), 250),
    });
    return () => { controls.stop(); document.documentElement.style.overflow = ""; };
  }, [open, onReveal]);

  const leave = () => setOpen(false);

  return (
    <AnimatePresence onExitComplete={() => { try { sessionStorage.setItem(KEY, "1"); } catch { /* storage unavailable */ } }}>
      {open && (
        <motion.div
          key="intro"
          exit={{ opacity: 0, scale: 1.35 }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-ink text-paper"
          role="status"
          aria-label="Loading Alumni Meet"
        >
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--brand)_14%,transparent),transparent_60%)]" />
          <Flythrough />
          <div className="relative z-10 px-5 text-center [text-shadow:0_2px_30px_rgba(0,0,0,0.7)]">
            <p className="text-xs uppercase tracking-[0.3em] text-paper/60">Alumni Meet</p>
            <p className="font-display text-[clamp(6rem,20vw,14rem)] leading-[0.9] text-brand tabular-nums">{String(count).padStart(2, "0")}</p>
            <p className="font-display text-2xl italic text-paper/80 sm:text-3xl">years of {event.programme}</p>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10" aria-hidden>
            <div className="h-full bg-brand" style={{ width: `${(count / event.years) * 100}%` }} />
          </div>
          <button onClick={leave} className="absolute bottom-6 right-6 rounded-full border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.2em] text-paper/70 transition-colors hover:border-brand hover:text-brand">
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
