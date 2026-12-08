import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import { programme } from "@/content/event";

const glow = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

export default function Programme() {
  return (
    <section id="programme" className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-40">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-brand-deep">04 / Programme</p>
        <h2 className="mt-5 max-w-2xl font-display text-5xl leading-[0.98] text-ink sm:text-7xl">
          Sign up, show up, <span className="italic text-brand-deep">stay late.</span>
        </h2>
      </Reveal>

      <ul className="mt-8 grid gap-3 sm:mt-16 sm:gap-4 sm:grid-cols-2">
        {programme.map((p, i) => (
          <li key={p.name}>
            <Reveal delay={i * 0.07}>
              <Link
                to="/signup"
                viewTransition
                onPointerMove={glow}
                className="group relative flex min-h-44 flex-col sm:min-h-64 justify-between overflow-hidden rounded-3xl border border-ink/10 bg-white p-5 transition-colors sm:p-7 hover:border-brand/50"
              >
                <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(360px circle at var(--x,50%) var(--y,50%), color-mix(in srgb, var(--brand) 22%, transparent), transparent 70%)" }} />
                <span className="relative flex items-start justify-between">
                  <span className="font-display text-5xl italic text-brand-deep tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <ArrowUpRight className="size-6 text-ink/65 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brand-deep" aria-hidden />
                </span>
                <span className="relative">
                  <span className="block font-display text-4xl text-ink sm:text-5xl">{p.name}</span>
                  <span className="mt-2 block text-ink/60">{p.note}</span>
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
