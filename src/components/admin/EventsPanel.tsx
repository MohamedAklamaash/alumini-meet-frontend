import { useState } from "react";
import axios from "axios";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Download, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  fetchParticipantsExport,
  useAdminEvents,
  useDeleteEvent,
  useEventParticipants,
  useRefreshEvents,
  type AdminEvent,
  type Participant,
} from "@/hooks/adminDashboard";
import { Field } from "@/components/shared/Field";
import { Button } from "@/components/ui/button";
import AdminTable, { TableSkeleton, type Column } from "./AdminTable";
import ErrorState from "./ErrorState";
import Pagination from "./Pagination";
import { day, downloadWorkbook, slug } from "./lib";
import { EventForm } from "./EventForm";
import { PARTICIPANT_HEADER, eventLabel, participantSheetRow } from "./songs";
import { useDebouncedValue } from "./useDebouncedValue";
import { useExport } from "./useExport";
import { usePage } from "./usePage";

const secondary = "border border-ink/20 bg-white text-ink hover:bg-paper-2";

function Participants({ event }: { event: AdminEvent }) {
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const debounced = useDebouncedValue(search.trim());
  const [page, setPage] = usePage(JSON.stringify([debounced, pageSize]));
  const q = useEventParticipants(event.id, debounced, page, pageSize, true);
  const withSong = event.askSongPreference;
  const [runExport, exporting] = useExport();

  const exportExcel = () =>
    runExport(async () => {
      const { items, total } = await fetchParticipantsExport(event.id, debounced);
      await downloadWorkbook(`${slug(event.eventName) || "event"}-participants.xlsx`, [
        {
          name: "Participants",
          header: PARTICIPANT_HEADER.filter((h) => withSong || h !== "Song"),
          rows: items.map((p) => {
            const row = participantSheetRow(event.eventName, p);
            return withSong ? row : row.filter((_, i) => PARTICIPANT_HEADER[i] !== "Song");
          }),
        },
      ]);
      return `Exported ${total} ${total === 1 ? "participant" : "participants"}`;
    });

  const columns: Column<Participant>[] = [
    { header: "Name", cell: (p) => p.user.profile?.name, className: "font-semibold" },
    { header: "Email", cell: (p) => p.user.email },
    { header: "Roll no", cell: (p) => p.user.profile?.rollNumber },
    { header: "Phone", cell: (p) => p.user.profile?.phoneNumber, className: "whitespace-nowrap" },
    ...(withSong ? [{ header: "Song", cell: (p: Participant) => p.songPreference }] : []),
    { header: "Registered", cell: (p) => day(p.createdAt), className: "whitespace-nowrap" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <Field
            label="Search participants"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, email, roll number, phone"
            autoComplete="off"
          />
        </div>
        <Button size="sm" onClick={exportExcel} disabled={exporting || !q.data || q.data.total === 0} className={`${secondary} mb-2`}>
          <Download aria-hidden /> {exporting ? "Exporting..." : "Export participants"}
        </Button>
      </div>
      {q.isError && !q.data ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} retrying={q.isFetching} />
      ) : !q.data ? (
        <TableSkeleton />
      ) : (
        <>
          <AdminTable
            caption={`Participants in ${eventLabel(event.eventName)}`}
            columns={columns}
            rows={q.data.items}
            rowKey={(p) => p.id}
            busy={q.isFetching}
            empty={debounced ? "No participants match this search." : "No one has registered for this event yet."}
          />
          <Pagination page={page} pageSize={pageSize} total={q.data.total} totalPages={q.data.totalPages} onPage={setPage} onPageSize={setPageSize} />
        </>
      )}
    </div>
  );
}

function DeleteConfirm({ event, count, onClose }: { event: AdminEvent; count: number; onClose: () => void }) {
  const remove = useDeleteEvent(event.id);
  const refresh = useRefreshEvents();

  const confirm = () =>
    remove.mutate(undefined, {
      onSuccess: async () => {
        await refresh();
        toast.success("Event deleted.");
      },
      onError: (error) =>
        toast.error((axios.isAxiosError(error) && error.response?.data?.message) || "Could not delete the event."),
    });

  return (
    <div role="alertdialog" aria-label={`Delete ${eventLabel(event.eventName)}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
      <p className="text-sm font-semibold text-ink">
        Delete this event and its {count} {count === 1 ? "registration" : "registrations"}?
      </p>
      <div className="flex gap-2">
        <Button size="sm" onClick={onClose} disabled={remove.isPending} className={secondary} autoFocus>
          Cancel
        </Button>
        <Button size="sm" variant="destructive" onClick={confirm} disabled={remove.isPending}>
          {remove.isPending ? "Deleting..." : "Delete"}
        </Button>
      </div>
    </div>
  );
}

function EventItem({ event }: { event: AdminEvent }) {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const [open, setOpen] = useState(false);
  const count = event.participantCount;

  return (
    <li className="rounded-2xl border border-ink/10 bg-white open:shadow-sm">
      <details className="group" onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl p-4 outline-none focus-visible:ring-4 focus-visible:ring-brand/25 sm:p-5 [&::-webkit-details-marker]:hidden">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-2xl text-ink">{eventLabel(event.eventName)}</h3>
            <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{event.about}</p>
            {event.askSongPreference && (
              <span className="mt-2 inline-block rounded-full bg-brand/30 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.15em] text-ink">
                Asks for songs
              </span>
            )}
          </div>
          <div className="shrink-0 text-right">
            <span className="block font-display text-4xl leading-none text-brand-deep [font-variant-numeric:lining-nums]">{count}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {count === 1 ? "participant" : "participants"}
            </span>
          </div>
          <ChevronDown aria-hidden className="size-5 shrink-0 text-ink-3 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        {open && (
          <div className="border-t border-ink/10 p-4 sm:p-5">
            <Participants event={event} />
          </div>
        )}
      </details>

      <div className="space-y-3 border-t border-ink/10 p-3 sm:px-5">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setMode("edit")} disabled={mode === "edit"} className={secondary}>
            <Pencil aria-hidden /> Edit
          </Button>
          <Button size="sm" onClick={() => setMode("delete")} disabled={mode === "delete"} className={`${secondary} hover:text-destructive`}>
            <Trash2 aria-hidden /> Delete
          </Button>
        </div>
        <AnimatePresence initial={false}>
          {mode === "edit" && <EventForm key="edit" event={event} onDone={() => setMode("view")} />}
          {mode === "delete" && (
            <motion.div
              key="delete"
              initial={reduce ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.18 }}
            >
              <DeleteConfirm event={event} count={count} onClose={() => setMode("view")} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

export default function EventsPanel() {
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim());
  const events = useAdminEvents(debounced);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-56 flex-1 sm:max-w-sm">
          <Field label="Search events" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Event name" autoComplete="off" />
        </div>
        <Button variant="brand" onClick={() => setAdding(true)} disabled={adding} className="mb-0.5">
          <Plus aria-hidden /> Add event
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">New events appear on every alumnus's dashboard straight away.</p>
      <AnimatePresence initial={false}>{adding && <EventForm key="add" onDone={() => setAdding(false)} />}</AnimatePresence>
      {events.isError && !events.data ? (
        <ErrorState error={events.error} onRetry={() => events.refetch()} retrying={events.isFetching} />
      ) : !events.data ? (
        <TableSkeleton />
      ) : events.data.length === 0 ? (
        <p className="rounded-xl border border-dashed border-ink/15 px-4 py-10 text-center text-muted-foreground">
          {debounced ? "No events match this search." : "No events have been created yet."}
        </p>
      ) : (
        <ul className={`space-y-3 transition-opacity motion-reduce:transition-none ${events.isFetching ? "opacity-60" : ""}`}>
          {events.data.map((event) => (
            <EventItem key={event.id} event={event} />
          ))}
        </ul>
      )}
    </div>
  );
}
