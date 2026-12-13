import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { dashboardService } from "@/features/dashboard/dashboard.service";

import { DashboardStats } from "@/features/dashboard/components/dashboard-stats";
import { RecentOrders } from "@/features/dashboard/components/recent-orders";
import { RevenueChart } from "@/features/dashboard/components/revenue-chart";

import { PageHeader } from "@/components/shared/page-header";
import { RefreshButton } from "@/components/shared/refresh-button";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/format";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted-foreground">Loading dashboard...</p>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const { stats, recentOrders, notifications, reports } =
    await dashboardService.getOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Monitor your orders, revenue and workflow activity."
        action={
          <>
            <RefreshButton />

            <Link href="/orders/new" className={buttonVariants()}>
              <Plus className="size-4" />
              New order
            </Link>
          </>
        }
      />

      <DashboardStats stats={stats} />

      <section className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <RevenueChart reports={reports} />

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>

            <Link
              href="/notifications"
              className="text-sm text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>

          <CardContent className="space-y-4">
            {notifications.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No recent notifications.
              </p>
            ) : (
              notifications.slice(0, 5).map((notification) => (
                <article
                  key={notification.id}
                  className="space-y-1 border-b pb-3 last:border-0"
                >
                  <p className="text-sm font-medium">{notification.message}</p>

                  <p className="text-metadata">
                    {formatDate(notification.createdAt)}
                  </p>
                </article>
              ))
            )}
          </CardContent>
        </Card>
      </section>

      <RecentOrders orders={recentOrders} />
    </div>
  );
}
