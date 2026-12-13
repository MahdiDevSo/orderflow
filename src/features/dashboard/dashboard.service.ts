import { desc, sql } from "drizzle-orm";

import { db } from "@/db";
import { orders, dailyReports } from "@/db/schema";

import { notificationService } from "@/features/notifications/notification.service";

export const dashboardService = {
  async getOverview() {
    const [stats, recentOrders, notifications, reports] = await Promise.all([
      db
        .select({
          totalOrders: sql<number>`
            count(*)
          `.mapWith(Number),

          completedOrders: sql<number>`
            count(*) filter (
              where ${orders.status} = 'COMPLETED'
            )
          `.mapWith(Number),

          awaitingPayment: sql<number>`
            count(*) filter (
              where ${orders.status} = 'AWAITING_PAYMENT'
            )
          `.mapWith(Number),

          revenueCents: sql<number>`
            coalesce(
              sum(${orders.totalCents}) filter (
                where ${orders.status} = 'COMPLETED'
              ),
              0
            )
          `.mapWith(Number),
        })
        .from(orders),

      db.select().from(orders).orderBy(desc(orders.createdAt)).limit(10),

      notificationService.findRecent(),

      db
        .select()
        .from(dailyReports)
        .orderBy(desc(dailyReports.reportDate))
        .limit(7),
    ]);

    return {
      stats: stats[0],
      recentOrders,
      notifications,
      reports,
    };
  },
};
