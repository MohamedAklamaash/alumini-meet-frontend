import type { ReactNode } from "react";

interface SectionProps {
  eyebrow: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export default function Section({ eyebrow, title, action, children }: SectionProps) {
  return (
    <section aria-label={title} className="rounded-2xl border border-ink/10 bg-white p-4 sm:p-7">
      <div className="mb-3 flex sm:mb-6 flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-deep">{eyebrow}</p>
          <h2 className="mt-1 font-display text-2xl text-ink sm:text-4xl">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
