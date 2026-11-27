import { Link } from "react-router-dom";

export type InfoRow = { label: string; value?: string };

export default function InfoCard({ title, rows }: { title: string; rows: InfoRow[] }) {
  return (
    <section className="h-full rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
      <h2 className="font-display text-2xl text-ink">{title}</h2>
      <dl className="mt-4 space-y-4">
        {rows.map((r) => (
          <div key={r.label}>
            <dt className="font-mono text-xs uppercase tracking-[0.18em] text-ink/55">{r.label}</dt>
            <dd className="mt-0.5 break-words font-medium text-ink">
              {r.value ?? (
                <Link to="/profile-update" aria-label={`Add ${r.label.toLowerCase()}`} className="text-ink/45 underline decoration-ink/20 underline-offset-4 transition-colors hover:text-brand-deep hover:decoration-brand-deep focus-visible:rounded focus-visible:outline-2 focus-visible:outline-brand-deep">
                  Add
                </Link>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
