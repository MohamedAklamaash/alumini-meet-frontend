import { Mail, Phone, ArrowUpRight } from "lucide-react";
import Img from "./Img";
import Reveal from "./Reveal";
import { contacts, event } from "@/content/event";

export default function Venue() {
  return (
    <section id="venue" className="border-t border-ink/10 bg-paper-2 py-28 sm:py-40">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 sm:px-8 lg:grid-cols-2">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand-deep">06 / Venue</p>
          <h2 className="mt-5 font-display text-5xl leading-[0.98] text-ink sm:text-7xl">
            Back where <span className="italic text-brand-deep">it started.</span>
          </h2>
          <p className="mt-5 text-ink/65">{event.venue}</p>
          <a href={event.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deep hover:underline">
            Open in Google Maps <ArrowUpRight className="size-4" aria-hidden />
          </a>

          <div className="mt-10 overflow-hidden rounded-3xl border border-ink/10">
            <Img name="site-faculties" alt="Faculty of the department" sizes="(min-width:1024px) 45vw, 90vw" className="h-auto w-full" />
          </div>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-ink/60">The faculty who taught us</p>

          <ul className="mt-10 grid gap-8 sm:grid-cols-2">
            {contacts.map((c) => (
              <li key={c.role}>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-deep">{c.role}</p>
                <p className="mt-1 font-display text-3xl text-ink">{c.name}</p>
                <p className="mt-2 flex items-center gap-2 text-ink/65"><Phone className="size-4" aria-hidden /><a href={`tel:${c.phone.replace(/\s/g, "")}`} className="hover:text-brand-deep">{c.phone}</a></p>
                {"email" in c && <p className="mt-1 flex items-center gap-2 break-all text-ink/65"><Mail className="size-4 shrink-0" aria-hidden /><a href={`mailto:${c.email}`} className="hover:text-brand-deep">{c.email}</a></p>}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.12}>
          <iframe
            title={`Map of ${event.institution}`}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(event.mapQuery)}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[420px] w-full rounded-3xl border border-ink/10 [filter:saturate(0.7)] lg:h-full lg:min-h-[560px]"
          />
        </Reveal>
      </div>
    </section>
  );
}
