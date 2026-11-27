import type { ReactNode } from "react";
import { useAdminSummary } from "@/hooks/adminDashboard";
import DonutChart from "@/components/charts/DonutChart";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "./ErrorState";
import { courseLabel } from "./lib";

type Slice = { category: string; count: number };

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-2xl border border-ink/10 bg-white p-5">
      <h3 className="mb-4 font-display text-2xl text-ink">{title}</h3>
      {children}
    </section>
  );
}

const visible = (slices: Slice[]) => slices.filter((s) => s.count > 0);

export default function InsightsPanel() {
  const { data, isPending, isError, error, refetch, isFetching } = useAdminSummary();

  if (isError) return <ErrorState error={error} onRetry={() => refetch()} retrying={isFetching} />;

  if (isPending) {
    return (
      <div role="status" aria-busy="true" aria-label="Loading" className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="rounded-2xl border border-ink/10 bg-white p-5">
            <Skeleton className="mb-4 h-7 w-40" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  const charts: { title: string; data: Slice[] }[] = [
    {
      title: "Food preference",
      data: visible([
        { category: "Vegetarian", count: data.food.veg },
        { category: "Non-vegetarian", count: data.food.nonVeg },
        { category: "Not specified", count: data.food.unspecified },
      ]),
    },
    {
      title: "Gender",
      data: visible([
        { category: "Male", count: data.gender.male },
        { category: "Female", count: data.gender.female },
        { category: "Prefer not to say", count: data.gender.preferNotToSay },
        { category: "Not specified", count: data.gender.unspecified },
      ]),
    },
    {
      title: "Graduation year",
      data: visible(
        [...data.graduationYears]
          .sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity))
          .map((g) => ({ category: g.year ? String(g.year) : "Not specified", count: g.count })),
      ),
    },
    {
      title: "Course",
      data: visible(data.courses.map((c) => ({ category: courseLabel(c.course), count: c.count }))),
    },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {charts.map((chart) => (
        <ChartCard key={chart.title} title={chart.title}>
          <DonutChart title={chart.title} data={chart.data} totalLabel="People" />
        </ChartCard>
      ))}
    </div>
  );
}
