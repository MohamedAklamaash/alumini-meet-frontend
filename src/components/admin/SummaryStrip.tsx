import { useAdminSummary } from "@/hooks/adminDashboard";
import { Skeleton } from "@/components/ui/skeleton";

function Stat({ label, value, loading }: { label: string; value: string | number | null; loading: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 bg-ink-2 px-4 py-3 sm:block sm:px-7 sm:py-6">
      <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/60">{label}</dt>
      <dd className="sm:mt-2">
        {loading ? (
          <Skeleton className="h-8 w-16 bg-white/10 sm:h-10 sm:w-20" />
        ) : (
          <span className="font-display text-3xl text-brand sm:text-5xl [font-variant-numeric:lining-nums]">{value ?? "-"}</span>
        )}
      </dd>
    </div>
  );
}

export default function SummaryStrip() {
  const { data, isPending } = useAdminSummary();

  return (
    <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl bg-ink-3 sm:grid-cols-3">
      <Stat label="Registered alumni" value={data?.users ?? null} loading={isPending} />
      <Stat label="Profiles complete" value={data ? `${data.profilesCompleted} / ${data.users}` : null} loading={isPending} />
      <Stat label="Event registrations" value={data?.registrations ?? null} loading={isPending} />
    </dl>
  );
}
