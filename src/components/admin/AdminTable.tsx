import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface AdminTableProps<T> {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty: ReactNode;
  busy?: boolean;
  minWidth?: string;
}

export const TableSkeleton = () => (
  <div role="status" aria-busy="true" aria-label="Loading" className="space-y-3">
    <Skeleton className="h-12 w-full rounded-xl" />
    {Array.from({ length: 6 }, (_, i) => (
      <Skeleton key={i} className="h-10 w-full rounded-lg" />
    ))}
  </div>
);

export default function AdminTable<T>({ caption, columns, rows, rowKey, empty, busy, minWidth = "48rem" }: AdminTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink/15 px-4 py-10 text-center text-muted-foreground">{empty}</div>
    );
  }
  return (
    <div
      aria-busy={busy}
      className={`overflow-x-auto rounded-xl border border-ink/10 transition-opacity duration-150 motion-reduce:transition-none ${busy ? "opacity-50" : ""}`}
    >
      <table className="w-full border-collapse text-left text-sm" style={{ minWidth }}>
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-paper-2">
          <tr>
            {columns.map((c) => (
              <th key={c.header} scope="col" className="whitespace-nowrap px-4 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-ink-3">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="transition-colors hover:bg-paper/60">
              {columns.map((c) => (
                <td key={c.header} className={`px-4 py-3 align-top text-ink ${c.className ?? ""}`}>
                  {c.cell(row) ?? <span className="text-ink/30">-</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
