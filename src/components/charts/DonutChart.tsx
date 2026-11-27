import { useMemo } from "react";
import { Cell, Label, Pie, PieChart } from "recharts";
import { useReducedMotion } from "framer-motion";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface DonutChartProps {
  title: string;
  data: { category: string; count: number }[];
  totalLabel?: string;
}

const colour = (index: number) => `var(--chart-${(index % 5) + 1})`;

function DonutChart({ title, data, totalLabel = "Total" }: DonutChartProps) {
  const reduceMotion = useReducedMotion();
  const total = useMemo(() => data.reduce((sum, item) => sum + item.count, 0), [data]);

  if (total === 0) {
    return (
      <div className="flex h-full min-h-48 items-center justify-center rounded-xl border border-dashed border-border px-4 text-center text-sm text-muted-foreground">
        Nothing to chart yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <ChartContainer
        config={{}}
        role="img"
        aria-label={`${title}: ${data.map((d) => `${d.category} ${d.count}`).join(", ")}`}
        className="aspect-square w-full max-w-48 shrink-0"
      >
        <PieChart>
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="category" />} />
          <Pie
            data={data}
            dataKey="count"
            nameKey="category"
            innerRadius="62%"
            strokeWidth={3}
            stroke="var(--card)"
            isAnimationActive={!reduceMotion}
          >
            {data.map((item, index) => (
              <Cell key={item.category} fill={colour(index)} />
            ))}
            <Label
              content={({ viewBox }) =>
                viewBox && "cx" in viewBox && "cy" in viewBox ? (
                  <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                    <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) - 4} className="fill-ink font-display text-4xl [font-variant-numeric:lining-nums]">
                      {total.toLocaleString()}
                    </tspan>
                    <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 20} className="fill-muted-foreground font-mono text-[10px] uppercase tracking-[0.2em]">
                      {totalLabel}
                    </tspan>
                  </text>
                ) : null
              }
            />
          </Pie>
        </PieChart>
      </ChartContainer>
      <ul className="w-full min-w-0 flex-1 space-y-2 text-sm">
        {data.map((item, index) => (
          <li key={item.category} className="flex items-center gap-2.5">
            <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: colour(index) }} />
            <span className="min-w-0 flex-1 truncate text-ink-2" title={item.category}>{item.category}</span>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {item.count} · {Math.round((item.count / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default DonutChart;
