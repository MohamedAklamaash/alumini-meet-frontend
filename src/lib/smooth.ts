import type Lenis from "lenis";

let instance: Lenis | null = null;

export function startSmoothScroll() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let frame = 0;
  let cancelled = false;
  import("lenis").then(({ default: LenisCtor }) => {
    if (cancelled) return;
    const lenis = new LenisCtor({ lerp: 0.1, wheelMultiplier: 0.9 });
    instance = lenis;
    frame = requestAnimationFrame(function raf(t) {
      lenis.raf(t);
      frame = requestAnimationFrame(raf);
    });
  });
  return () => {
    cancelled = true;
    cancelAnimationFrame(frame);
    instance?.destroy();
    instance = null;
  };
}

export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (instance) instance.scrollTo(el, { offset: -20, duration: 1.4, immediate });
  else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
  return true;
}

export function scrollToIdWhenReady(id: string, immediate = false) {
  let tries = 0;
  const timer = window.setInterval(() => {
    if (scrollToId(id, immediate) || ++tries > 60) window.clearInterval(timer);
  }, 50);
  return () => window.clearInterval(timer);
}
