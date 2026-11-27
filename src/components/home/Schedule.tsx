import Reveal from "./Reveal";
import { arrivalNote, schedule } from "@/content/event";

export default function Schedule() {
  return (
    <section id="schedule" className="bg-paper-2 py-28 sm:py-40">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand-deep">03 / Schedule</p>
          <h2 className="mt-5 max-w-3xl font-display text-5xl leading-[0.98] text-ink sm:text-7xl">
            Three days, <span className="italic text-brand-deep">one reunion.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">
            This is the tentative plan. Timings and places may shift, and registered alumni will get the final version by email.
          </p>
          <p className="mt-3 max-w-xl text-ink/70">{arrivalNote}</p>
        </Reveal>

        <ol className="mt-14 grid gap-5 lg:grid-cols-3">
          {schedule.map((d, i) => (
            <Reveal key={d.day} delay={i * 0.08} className="h-full">
              <li className="flex h-full flex-col rounded-3xl border border-ink/10 bg-white p-7">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-brand-deep">{d.day}</p>
                <p className="mt-1 font-display text-5xl text-ink">{d.date}</p>
                <h3 className="mt-2 font-display text-2xl italic text-ink/80">{d.title}</h3>
                <ul className="mt-7 space-y-6 border-l border-ink/15 pl-5">
                  {d.items.map((it) => (
                    <li key={it.title} className="relative">
                      <span aria-hidden className="absolute -left-[25px] top-1.5 size-2 rounded-full bg-brand-deep" />
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">{it.time}</p>
                      <p className="mt-1 font-semibold text-ink">{it.title}</p>
                      <p className="mt-1 leading-relaxed text-ink/70">{it.note}</p>
                    </li>
                  ))}
                </ul>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
