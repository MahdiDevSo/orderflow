import { Suspense } from "react";

import { dashboardService } from "@/features/dashboard/dashboard.service";
import { DashboardStats } from "@/features/dashboard/components/dashboard-stats";
import { RecentOrders } from "@/features/dashboard/components/recent-orders";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <p className="p-10 text-sm text-muted-foreground">
          Loading dashboard...
        </p>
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
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-metadata">OrderFlow</p>

            <h1 className="page-title">Dashboard</h1>

            <p className="text-description">
              Monitor orders, revenue and workflow activity.
            </p>
          </div>

          <ThemeSwitcher />
        </header>

        <DashboardStats stats={stats} />

        <RecentOrders orders={recentOrders} />

        <section className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {notifications.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No notifications yet.
                </p>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="border-b pb-3 last:border-0"
                  >
                    <p className="text-sm font-medium">
                      {notification.message}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {notification.createdAt.toISOString()}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Daily Reports</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {reports.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No reports generated yet.
                </p>
              ) : (
                reports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between border-b pb-3 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{report.reportDate}</p>

                      <p className="text-xs text-muted-foreground">
                        {report.completedOrders} completed orders
                      </p>
                    </div>

                    <p className="font-semibold">
                      ${(report.revenueCents / 100).toFixed(2)}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
