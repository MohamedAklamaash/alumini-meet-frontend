import type Lenis from "lenis";

let instance: Lenis | null = null;

export function startSmoothScroll() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return () => {};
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

const targetTop = (el: HTMLElement) => {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  return Math.max(0, Math.round(window.scrollY + el.getBoundingClientRect().top - margin));
};

export function scrollToIdWhenReady(id: string) {
  const started = performance.now();
  let timer = 0;
  const stop = () => {
    window.clearTimeout(timer);
    for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) window.removeEventListener(type, stop);
  };
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) window.addEventListener(type, stop, { passive: true, once: true });

  const align = () => {
    const el = document.getElementById(id);
    if (el) {
      const top = targetTop(el);
      if (Math.abs(window.scrollY - top) > 3) {
        if (instance) instance.scrollTo(top, { immediate: true });
        else window.scrollTo({ top, behavior: "auto" });
      }
    }
    if (performance.now() - started < 3000) timer = window.setTimeout(align, 80);
    else stop();
  };
  align();
  void document.fonts?.ready.then(align);
  return stop;
}
