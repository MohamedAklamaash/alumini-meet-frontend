import React from "react";
import {
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface Column<T = any> {
  field: keyof T;
  headerName: string;
  cellRenderer?: (value: T[keyof T], row: T) => React.ReactNode;
}

interface GenericTableProps<T> {
  data: T[];
  columns: Column<T>[];
  caption: string;
  emptyMessage?: string;
  className?: string;
}

function GenericTable<T>({ data, columns, caption, emptyMessage = "Nothing to show yet.", className }: GenericTableProps<T>) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={caption}
      className={cn(
        "max-w-full overflow-auto rounded-xl border border-border bg-white outline-none focus-visible:ring-4 focus-visible:ring-brand/25",
        className,
      )}
    >
      <table className="w-full caption-bottom text-sm">
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader className="sticky top-0 z-10 bg-paper-2">
          <TableRow className="hover:bg-paper-2">
            {columns.map((col) => (
              <TableHead
                key={String(col.field)}
                scope="col"
                className="h-11 px-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-ink-3"
              >
                {col.headerName}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <TableRow key={rowIndex} className="hover:bg-paper/60">
                {columns.map((col) => {
                  const rawValue = row[col.field];
                  return (
                    <TableCell key={String(col.field)} className="px-4 py-3 text-ink-2">
                      {col.cellRenderer
                        ? col.cellRenderer(rawValue, row)
                        : (rawValue as React.ReactNode) ?? <span className="text-ink/35">-</span>}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="px-4 py-10 text-center text-muted-foreground">
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </table>
    </div>
  );
}

export default GenericTable;
