import Combobox from "@/components/shared/Combobox";
import { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZES = [10, 20, 50];

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
}

const pageItems = (page: number, last: number) => {
  const wanted = [...new Set([1, page - 1, page, page + 1, last])].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
  const items: (number | string)[] = [];
  wanted.forEach((p, i) => {
    const prev = wanted[i - 1];
    if (prev !== undefined && p - prev > 1) items.push(p - prev === 2 ? prev + 1 : `gap-${i}`);
    items.push(p);
  });
  return items;
};

const control =
  "inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-full border border-ink/20 bg-white px-3 text-sm font-semibold text-ink outline-none transition-colors hover:bg-paper-2 focus-visible:ring-4 focus-visible:ring-brand/40 disabled:pointer-events-none disabled:opacity-40";

export default function Pagination({ page, pageSize, total, totalPages, onPage, onPageSize }: PaginationProps) {
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) onPage(totalPages);
  }, [page, totalPages, onPage]);

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <p role="status" className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground">
        Showing {from}-{to} of {total}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-ink-3">
          <span aria-hidden>Rows</span>
          <Combobox
            label="Rows per page"
            hideLabel
            compact
            dropUp
            searchable={false}
            className="w-24"
            value={String(pageSize)}
            onChange={(v) => onPageSize(Number(v))}
            options={PAGE_SIZES.map((s) => ({ value: String(s), label: String(s) }))}
          />
        </div>
        {totalPages > 1 && (
          <nav aria-label="Pagination" className="flex items-center gap-1.5">
            <button type="button" className={control} onClick={() => onPage(page - 1)} disabled={page <= 1}>
              <ChevronLeft className="size-4" aria-hidden /> Previous
            </button>
            <span className="px-2 text-sm text-ink-3 sm:hidden">
              {page} / {totalPages}
            </span>
            <ul className="hidden items-center gap-1.5 sm:flex">
              {pageItems(page, totalPages).map((item) =>
                typeof item === "number" ? (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => onPage(item)}
                      aria-current={item === page ? "page" : undefined}
                      aria-label={`Page ${item}`}
                      className={`${control} ${item === page ? "border-ink bg-ink text-paper hover:bg-ink" : ""}`}
                    >
                      {item}
                    </button>
                  </li>
                ) : (
                  <li key={item} aria-hidden className="px-1 text-ink-3">...</li>
                ),
              )}
            </ul>
            <button type="button" className={control} onClick={() => onPage(page + 1)} disabled={page >= totalPages}>
              Next <ChevronRight className="size-4" aria-hidden />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
