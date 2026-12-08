import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SiteNav from "@/components/home/SiteNav";
import Hero from "@/components/home/Hero";
import Intro, { shouldPlayIntro } from "@/components/home/Intro";
import { event } from "@/content/event";
import { scrollToIdWhenReady, startSmoothScroll } from "@/lib/smooth";

const Reunion = lazy(() => import("@/components/home/Reunion"));
const Journey = lazy(() => import("@/components/home/Journey"));
const Schedule = lazy(() => import("@/components/home/Schedule"));
const Programme = lazy(() => import("@/components/home/Programme"));
const GalleryPin = lazy(() => import("@/components/home/GalleryPin"));
const Venue = lazy(() => import("@/components/home/Venue"));

export const Home = () => {
  const [ready, setReady] = useState(() => !shouldPlayIntro());
  const reveal = useCallback(() => setReady(true), []);
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    return scrollToIdWhenReady(hash.slice(1), true);
  }, [hash]);

  useEffect(() => {
    let stop = () => {};
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 400));
    idle(() => { stop = startSmoothScroll(); });
    return () => stop();
  }, []);

  return (
    <div className="relative bg-paper font-sans text-ink">
      <Intro onReveal={reveal} />
      <SiteNav />
      <main>
        <Hero ready={ready} />
        <Suspense fallback={<div className="min-h-screen" aria-hidden />}>
          <Reunion />
          <Journey />
          <Schedule />
          <Programme />
          <GalleryPin />
          <Venue />
        </Suspense>
      </main>
      <footer className="bg-ink text-paper border-t border-white/10 px-5 py-14 text-center sm:px-8 sm:py-24">
        <p className="font-display text-[clamp(3rem,10vw,8rem)] leading-none">
          See you <span className="italic text-brand">there.</span>
        </p>
        <p className="mt-4 text-paper/70">{event.dateLabel}, {event.venue}</p>
        <Link to="/signup" viewTransition className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-brand px-8 font-semibold text-ink transition-transform hover:scale-[1.04] active:scale-95">
          Register now <ArrowRight className="size-4" aria-hidden />
        </Link>
        <p className="mt-10 text-xs uppercase sm:mt-16 tracking-[0.2em] text-paper/65">
          &copy; {new Date().getFullYear()} {event.institution}. {event.department}.
        </p>
      </footer>
    </div>
  );
};

export default Home;
