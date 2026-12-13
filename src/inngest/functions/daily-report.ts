import { inngest } from "../client";
import { reportService } from "@/features/reports/report.service";

export const dailyReport = inngest.createFunction(
  {
    id: "daily-report",

    // Every minute during development.
    triggers: {
      cron: "* * * * *",
    },

    retries: 3,
    concurrency: {
      limit: 1,
    },
  },

  async ({ event, step }) => {
    const reportDate = await step.run("calculate-report-date", async () => {
      const scheduledAt = event.ts ? new Date(event.ts) : new Date();

      const somaliaTime = new Date(scheduledAt.getTime() + 3 * 60 * 60 * 1000);

      somaliaTime.setUTCDate(somaliaTime.getUTCDate() - 1);

      return somaliaTime.toISOString().slice(0, 10);
    });

    return step.run("generate-daily-report", async () => {
      return reportService.generateDaily(reportDate);
    });
  },
);
