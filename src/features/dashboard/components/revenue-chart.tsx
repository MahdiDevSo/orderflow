"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency } from "@/lib/format";

type ReportPoint = {
  reportDate: string;
  revenueCents: number;
};

export function RevenueChart({ reports }: { reports: ReportPoint[] }) {
  const data = [...reports]
    .sort((a, b) => a.reportDate.localeCompare(b.reportDate))
    .map((report) => ({
      date: report.reportDate,
      revenue: report.revenueCents / 100,
    }));

  return (
    <Card className="min-w-0 shadow-card">
      <CardHeader>
        <CardTitle>Revenue overview</CardTitle>

        <CardDescription>
          Completed order value from the last seven available reports.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <EmptyState
            title="No report data"
            description="Revenue will appear after the daily report workflow runs."
          />
        ) : (
          <>
            <div
              className="h-72 w-full min-w-0"
              role="group"
              aria-label="Daily revenue bar chart"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  accessibilityLayer
                  margin={{
                    top: 10,
                    right: 10,
                    bottom: 5,
                    left: 5,
                  }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) => String(value).slice(5)}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 12,
                      fill: "var(--muted-foreground)",
                    }}
                  />

                  <YAxis
                    tickFormatter={(value) => `$${value}`}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 12,
                      fill: "var(--muted-foreground)",
                    }}
                  />

                  <Tooltip
                    cursor={{
                      fill: "var(--muted)",
                    }}
                    contentStyle={{
                      background: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: "var(--radius)",
                      color: "var(--foreground)",
                    }}
                    itemStyle={{
                      color: "var(--foreground)",
                    }}
                    formatter={(value) => formatCurrency(Number(value) * 100)}
                  />

                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={48}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-muted-foreground">
                View chart data
              </summary>

              <dl className="mt-3 space-y-2">
                {data.map((item) => (
                  <div key={item.date} className="flex justify-between gap-4">
                    <dt>{item.date}</dt>

                    <dd className="font-medium tabular-nums">
                      {formatCurrency(item.revenue * 100)}
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          </>
        )}
      </CardContent>
    </Card>
  );
}
