import Reveal from "./Reveal";
import ScrollText from "./ScrollText";
import { event } from "@/content/event";

export default function Reunion() {
  return (
    <section id="reunion" className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-44">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand-deep">01 / The reunion</p>
      </Reveal>
      <ScrollText
        className="mt-8 font-display text-[clamp(1.6rem,5.6vw,4.8rem)] leading-[1.08] text-ink"
        text={event.intro}
      />
    </section>
  );
}
