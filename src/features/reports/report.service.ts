import { and, desc, gte, lt, sql } from "drizzle-orm";

import { db } from "@/db";
import { orders, dailyReports } from "@/db/schema";

export const reportService = {
  async findRecent(limit = 30) {
    return db
      .select()
      .from(dailyReports)
      .orderBy(desc(dailyReports.reportDate))
      .limit(limit);
  },

  async generateDaily(reportDate: string) {
    // Somalia uses UTC+3.
    const start = new Date(`${reportDate}T00:00:00+03:00`);

    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    const [stats] = await db
      .select({
        totalOrders: sql<number>`
          count(*)
        `.mapWith(Number),

        completedOrders: sql<number>`
          count(*) filter (
            where ${orders.status} = 'COMPLETED'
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
      .from(orders)
      .where(and(gte(orders.createdAt, start), lt(orders.createdAt, end)));

    if (!stats) {
      throw new Error("Failed to calculate report");
    }

    const values = {
      reportDate,
      ...stats,
      generatedAt: new Date(),
    };

    const [report] = await db
      .insert(dailyReports)
      .values(values)
      .onConflictDoUpdate({
        target: dailyReports.reportDate,
        set: {
          ...stats,
          generatedAt: new Date(),
        },
      })
      .returning();

    return report;
  },
};
