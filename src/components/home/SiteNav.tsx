import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { localStorageService } from "@/services/localStorage.service";
import { scrollToId } from "@/lib/smooth";
import { homeFor, roleFromToken } from "@/lib/session";

const links = [
  { id: "reunion", label: "Reunion" },
  { id: "journey", label: "25 years" },
  { id: "schedule", label: "Schedule" },
  { id: "programme", label: "Activities" },
  { id: "gallery", label: "Gallery" },
  { id: "venue", label: "Venue" },
];

export default function SiteNav() {
  const signedIn = Boolean(localStorageService.getItem<string>("access_token"));
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className={cn("fixed inset-x-0 top-0 z-50 transition-[padding] duration-300 ease-out", scrolled ? "px-3 pt-3 sm:px-4 sm:pt-4" : "px-0 pt-0")}
    >
      <nav
        aria-label="Primary"
        style={{ maxWidth: scrolled ? "72rem" : "100%" }}
        className={cn(
          "mx-auto flex items-center justify-between gap-3 border sm:backdrop-blur-xl transition-[max-width,border-radius,background-color,padding,border-color] duration-300 ease-out sm:gap-4",
          scrolled
            ? "rounded-full border-white/10 bg-ink/95 py-1.5 pl-4 pr-1.5 sm:py-2 sm:pl-5 sm:pr-2"
            : "rounded-none border-transparent border-b-white/10 bg-ink/90 px-4 sm:bg-ink/60 py-3 sm:px-8 sm:py-4",
        )}
      >
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="whitespace-nowrap font-display text-xl text-paper sm:text-2xl">
          Alumni <span className="italic text-brand">Meet</span>
        </a>
        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={(e) => { e.preventDefault(); scrollToId(l.id); }}
                className="rounded-full px-4 py-2 text-sm text-paper/65 transition-colors hover:bg-white/10 hover:text-paper"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Link
            to={signedIn ? homeFor(roleFromToken(), true) : "/signup"}
            viewTransition
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold sm:h-10 sm:gap-2 sm:px-5 text-ink transition-transform hover:scale-[1.04] active:scale-95"
          >
            {signedIn ? "Dashboard" : "Register"} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </nav>
    </motion.header>
  );
}
