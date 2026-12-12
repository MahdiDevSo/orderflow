import { sql } from "drizzle-orm";

import { inngest } from "../client";
import { db } from "@/db";

export const healthCheck = inngest.createFunction(
  {
    id: "health-check",
    triggers: { event: "system/health-check" },
    retries: 2,
  },
  async ({ step }) => {
    return await step.run("check-database", async () => {
      await db.execute(sql`SELECT 1`);

      return {
        service: "orderflow",
        database: "connected",
        status: "healthy",
        checkedAt: new Date().toISOString(),
      };
    });
  },
);
