import { useEffect, useState } from "react";

const split = (ms: number) => [
  ["days", Math.floor(ms / 86_400_000)],
  ["hrs", Math.floor((ms / 3_600_000) % 24)],
  ["min", Math.floor((ms / 60_000) % 60)],
  ["sec", Math.floor((ms / 1000) % 60)],
] as const;

export default function Countdown({ target }: { target: string }) {
  const end = new Date(target).getTime();
  const [left, setLeft] = useState(() => Math.max(0, end - Date.now()));

  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, end - Date.now())), 1000);
    return () => clearInterval(id);
  }, [end]);

  if (left === 0) return <p className="font-display text-3xl text-brand">The reunion is on. Welcome back.</p>;

  return (
    <dl className="flex items-baseline gap-5 sm:gap-8" aria-label="Time until the alumni meet">
      {split(left).map(([label, value]) => (
        <div key={label}>
          <dd className="font-display text-5xl tabular-nums text-paper sm:text-6xl">{String(value).padStart(2, "0")}</dd>
          <dt className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-brand">{label}</dt>
        </div>
      ))}
    </dl>
  );
}
