import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Img from "@/components/home/Img";
import { event } from "@/content/event";

type Props = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
};

export default function AuthShell({ eyebrow, title, subtitle, children, footer, wide }: Props) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="grain relative hidden overflow-hidden bg-ink lg:block">
        <Img name="site-psg-a-block" alt="" priority className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/80" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="font-display text-3xl text-brand">
            Alumni<span className="text-paper/70"> Meet</span>
          </Link>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-brand">Special edition</p>
            <p className="mt-3 font-display text-[7rem] leading-[0.85] text-brand lining-nums">{event.years}</p>
            <p className="font-display text-4xl italic text-paper">years of {event.programme}</p>
            <p className="mt-6 max-w-sm text-paper/65">
              {event.institution}, {event.dateLabel}.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center bg-paper px-5 py-14 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className={`w-full ${wide ? "max-w-2xl" : "max-w-md"}`}
        >
          <Link to="/" className="mb-10 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-ink/55 transition-colors hover:text-brand-deep">
            <ArrowLeft className="size-4" aria-hidden /> Back to site
          </Link>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-brand-deep">{eyebrow}</p>
          <h1 className="mt-2 font-display text-5xl leading-none text-ink">{title}</h1>
          {subtitle && <p className="mt-3 text-ink/65">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-ink/65">{footer}</div>}
        </motion.div>
      </main>
    </div>
  );
}
