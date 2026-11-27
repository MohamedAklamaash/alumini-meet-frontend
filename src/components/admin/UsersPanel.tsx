import { useState } from "react";
import { Download, X } from "lucide-react";
import { Field } from "@/components/shared/Field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { courseOptions } from "@/lib/options";
import { fetchUsersExport, useAdminSummary, useAdminUsers, type AdminUser, type UserFilters, type UserSort } from "@/hooks/adminDashboard";
import AdminTable, { TableSkeleton, type Column } from "./AdminTable";
import ErrorState from "./ErrorState";
import FilterSelect from "./FilterSelect";
import Pagination from "./Pagination";
import { courseLabel, day, downloadWorkbook, foodLabel, genderLabel, USER_HEADER, userSheetRow } from "./lib";
import { useDebouncedValue } from "./useDebouncedValue";
import { useExport } from "./useExport";
import { usePage } from "./usePage";

const NO_FILTERS = { course: "", year: "", status: "", food: "" };

const SORTS: { value: UserSort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A-Z" },
];

const COLUMNS: Column<AdminUser>[] = [
  { header: "Name", cell: (u) => u.profile?.name, className: "whitespace-nowrap font-semibold" },
  { header: "Email", cell: (u) => u.email, className: "whitespace-nowrap" },
  {
    header: "Profile",
    cell: (u) => (
      <Badge className={u.isCompleted ? "bg-brand/30 text-ink" : "bg-paper-2 text-ink-3"}>
        {u.isCompleted ? "Complete" : "Incomplete"}
      </Badge>
    ),
  },
  { header: "Course", cell: (u) => u.profile?.course && courseLabel(u.profile.course) },
  { header: "Year", cell: (u) => u.profile?.graduationYear },
  { header: "Roll no", cell: (u) => u.profile?.rollNumber },
  { header: "Phone", cell: (u) => u.profile?.phoneNumber, className: "whitespace-nowrap" },
  { header: "Gender", cell: (u) => genderLabel(u.profile?.gender) },
  { header: "Designation", cell: (u) => u.profile?.designation },
  { header: "Address", cell: (u) => u.profile?.address },
  { header: "Food", cell: (u) => u.foodPreference && foodLabel(u.foodPreference) },
  { header: "Registered", cell: (u) => day(u.createdAt), className: "whitespace-nowrap" },
];

export default function UsersPanel() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState<UserSort>("newest");
  const [pageSize, setPageSize] = useState(20);

  const debouncedSearch = useDebouncedValue(search.trim());
  const query: UserFilters = { search: debouncedSearch, ...filters, sort };
  const [page, setPage] = usePage(JSON.stringify([query, pageSize]));

  const users = useAdminUsers(query, page, pageSize);
  const summary = useAdminSummary();
  const [runExport, exporting] = useExport();

  const years = [...new Set((summary.data?.graduationYears ?? []).flatMap((g) => (g.year ? [g.year] : [])))]
    .sort((a, b) => b - a)
    .map((y) => ({ value: String(y), label: String(y) }));

  const set = (key: keyof typeof NO_FILTERS) => (value: string) => setFilters((f) => ({ ...f, [key]: value }));

  const chips = [
    search.trim() && { label: `Search: ${search.trim()}`, clear: () => setSearch("") },
    filters.course && { label: courseLabel(filters.course), clear: () => set("course")("") },
    filters.year && { label: `Class of ${filters.year}`, clear: () => set("year")("") },
    filters.status && { label: filters.status === "complete" ? "Profile complete" : "Profile incomplete", clear: () => set("status")("") },
    filters.food && { label: foodLabel(filters.food), clear: () => set("food")("") },
  ].filter((c): c is { label: string; clear: () => void } => Boolean(c));

  const clearAll = () => {
    setSearch("");
    setFilters(NO_FILTERS);
  };

  const exportExcel = () =>
    runExport(async () => {
      const { items, total } = await fetchUsersExport(query);
      await downloadWorkbook("registered-alumni.xlsx", [{ name: "Alumni", header: USER_HEADER, rows: items.map(userSheetRow) }]);
      return `Exported ${total} alumni`;
    });

  const data = users.data;

  return (
    <div className="space-y-5">
      <Field
        label="Search"
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Name, email, roll number, phone, designation, city"
        autoComplete="off"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <FilterSelect label="Course" value={filters.course} onChange={set("course")} options={courseOptions} />
        <FilterSelect label="Graduation year" value={filters.year} onChange={set("year")} options={years} />
        <FilterSelect
          label="Profile"
          value={filters.status}
          onChange={set("status")}
          options={[{ value: "complete", label: "Complete" }, { value: "incomplete", label: "Incomplete" }]}
        />
        <FilterSelect
          label="Food"
          value={filters.food}
          onChange={set("food")}
          options={[{ value: "Veg", label: "Vegetarian" }, { value: "NonVeg", label: "Non-vegetarian" }]}
        />
        <FilterSelect label="Sort by" value={sort} onChange={(v) => setSort(v as UserSort)} options={SORTS} allLabel="" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <li key={chip.label}>
              <button
                type="button"
                onClick={chip.clear}
                aria-label={`Remove filter ${chip.label}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-brand/25 px-3 text-xs font-semibold text-ink outline-none transition-colors hover:bg-brand/40 focus-visible:ring-4 focus-visible:ring-brand/40"
              >
                {chip.label} <X className="size-3" aria-hidden />
              </button>
            </li>
          ))}
          {chips.length > 0 && (
            <li>
              <Button variant="ghost" size="sm" onClick={clearAll} className="text-brand-deep">Clear filters</Button>
            </li>
          )}
        </ul>
        <Button size="sm" onClick={exportExcel} disabled={exporting || !data || data.total === 0}>
          <Download aria-hidden /> {exporting ? "Exporting..." : "Export Excel"}
        </Button>
      </div>

      {users.isError && !data ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} retrying={users.isFetching} />
      ) : !data ? (
        <TableSkeleton />
      ) : (
        <>
          <AdminTable
            caption="Registered alumni"
            columns={COLUMNS}
            rows={data.items}
            rowKey={(u) => u.id}
            minWidth="76rem"
            busy={users.isFetching}
            empty={chips.length > 0 ? "No alumni match these filters." : "Nobody has registered yet."}
          />
          {users.isError && (
            <p role="alert" className="text-sm text-destructive">
              Could not refresh the list.{" "}
              <button type="button" onClick={() => users.refetch()} className="font-semibold underline">Try again</button>
            </p>
          )}
          <Pagination page={page} pageSize={pageSize} total={data.total} totalPages={data.totalPages} onPage={setPage} onPageSize={setPageSize} />
        </>
      )}
    </div>
  );
}
