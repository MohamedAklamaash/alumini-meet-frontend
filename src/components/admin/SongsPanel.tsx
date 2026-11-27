import { useState } from "react";
import { Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  fetchSongsExport,
  useAllSongs,
  useGroupedSongs,
  type GroupedSong,
  type SongSuggestion,
  type SongView,
} from "@/hooks/adminDashboard";
import AdminTable, { TableSkeleton, type Column } from "./AdminTable";
import ErrorState from "./ErrorState";
import Pagination from "./Pagination";
import { day, downloadWorkbook } from "./lib";
import { SONG_HEADER, eventLabel, songSheetRow } from "./songs";
import { useDebouncedValue } from "./useDebouncedValue";
import { useExport } from "./useExport";
import { usePage } from "./usePage";

const SHOWN_PEOPLE = 3;

const GROUPED: Column<GroupedSong>[] = [
  { header: "Song", cell: (s) => s.song, className: "font-semibold" },
  {
    header: "Count",
    cell: (s) => <span className="font-display text-2xl leading-none text-brand-deep [font-variant-numeric:lining-nums]">{s.count}</span>,
  },
  { header: "Events", cell: (s) => s.events.map(eventLabel).join(", ") },
  {
    header: "Suggested by",
    cell: (s) => {
      const extra = s.people.length - SHOWN_PEOPLE;
      return (
        <span title={s.people.join(", ")}>
          {s.people.slice(0, SHOWN_PEOPLE).join(", ")}
          {extra > 0 && <span className="text-ink-3"> +{extra} more</span>}
        </span>
      );
    },
  },
];

const ALL: Column<SongSuggestion>[] = [
  { header: "Song", cell: (s) => s.songPreference, className: "font-semibold" },
  { header: "Event", cell: (s) => eventLabel(s.event.eventName) },
  { header: "Suggested by", cell: (s) => s.user.profile?.name },
  { header: "Email", cell: (s) => s.user.email },
  { header: "Roll no", cell: (s) => s.user.profile?.rollNumber },
  { header: "Phone", cell: (s) => s.user.profile?.phoneNumber, className: "whitespace-nowrap" },
  { header: "Added", cell: (s) => day(s.createdAt), className: "whitespace-nowrap" },
];

const toggle = (active: boolean) =>
  `h-8 rounded-full px-3 font-mono text-xs uppercase tracking-[0.15em] outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/40 ${active ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`;

interface ViewProps {
  search: string;
  pageSize: number;
  onPageSize: (size: number) => void;
}

function GroupedView({ search, pageSize, onPageSize }: ViewProps) {
  const [page, setPage] = usePage(JSON.stringify([search, pageSize]));
  const q = useGroupedSongs(search, page, pageSize, true);

  if (q.isError && !q.data) return <ErrorState error={q.error} onRetry={() => q.refetch()} retrying={q.isFetching} />;
  if (!q.data) return <TableSkeleton />;
  return (
    <>
      <AdminTable
        caption="Song suggestions by song"
        columns={GROUPED}
        rows={q.data.items}
        rowKey={(s) => s.song}
        busy={q.isFetching}
        empty={search ? "No songs match this search." : "No song suggestions yet. They appear here when attendees join an event that asks for one."}
      />
      <Pagination page={page} pageSize={pageSize} total={q.data.total} totalPages={q.data.totalPages} onPage={setPage} onPageSize={onPageSize} />
    </>
  );
}

function AllView({ search, pageSize, onPageSize }: ViewProps) {
  const [page, setPage] = usePage(JSON.stringify([search, pageSize]));
  const q = useAllSongs(search, page, pageSize, true);

  if (q.isError && !q.data) return <ErrorState error={q.error} onRetry={() => q.refetch()} retrying={q.isFetching} />;
  if (!q.data) return <TableSkeleton />;
  return (
    <>
      <AdminTable
        caption="All song suggestions"
        columns={ALL}
        rows={q.data.items}
        rowKey={(s) => s.id}
        busy={q.isFetching}
        minWidth="56rem"
        empty={search ? "No suggestions match this search." : "No song suggestions yet. They appear here when attendees join an event that asks for one."}
      />
      <Pagination page={page} pageSize={pageSize} total={q.data.total} totalPages={q.data.totalPages} onPage={setPage} onPageSize={onPageSize} />
    </>
  );
}

export default function SongsPanel() {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<SongView>("grouped");
  const [pageSize, setPageSize] = useState(20);
  const debounced = useDebouncedValue(search.trim());
  const [runExport, exporting] = useExport();

  const exportExcel = () =>
    runExport(async () => {
      const { items, total } = await fetchSongsExport(debounced);
      await downloadWorkbook("song-suggestions.xlsx", [{ name: "Song suggestions", header: SONG_HEADER, rows: items.map(songSheetRow) }]);
      return `Exported ${total} song ${total === 1 ? "suggestion" : "suggestions"}`;
    });

  const View = view === "grouped" ? GroupedView : AllView;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/45" />
          <Input
            type="search"
            aria-label="Search song suggestions"
            placeholder="Search song, event or person"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
            className="h-10 rounded-full border-border bg-white pl-10 focus-visible:border-brand-deep focus-visible:ring-4 focus-visible:ring-brand/25"
          />
        </div>
        <div role="group" aria-label="View" className="flex rounded-full bg-paper-2 p-1">
          <button type="button" aria-pressed={view === "grouped"} onClick={() => setView("grouped")} className={toggle(view === "grouped")}>By song</button>
          <button type="button" aria-pressed={view === "all"} onClick={() => setView("all")} className={toggle(view === "all")}>All suggestions</button>
        </div>
        <Button size="sm" onClick={exportExcel} disabled={exporting} className="sm:ml-auto">
          <Download aria-hidden /> {exporting ? "Exporting..." : "Export Excel"}
        </Button>
      </div>
      <View search={debounced} pageSize={pageSize} onPageSize={setPageSize} />
    </div>
  );
}
