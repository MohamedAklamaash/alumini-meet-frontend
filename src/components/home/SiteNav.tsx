import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4"
    >
      <nav aria-label="Primary" className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-white/10 bg-ink/95 py-1.5 pl-4 pr-1.5 backdrop-blur-xl sm:gap-4 sm:py-2 sm:pl-5 sm:pr-2">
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
