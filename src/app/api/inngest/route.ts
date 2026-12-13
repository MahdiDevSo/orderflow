import { serve } from "inngest/next";

import { inngest } from "@/inngest/client";

import { healthCheck } from "@/inngest/functions/health-check";
import { processOrder } from "@/inngest/functions/process-order";
import { paymentReminder } from "@/inngest/functions/payment-reminder";
import { orderNotification } from "@/inngest/functions/order-notification";
import { dailyReport } from "@/inngest/functions/daily-report";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    healthCheck,
    processOrder,
    paymentReminder,
    orderNotification,
    dailyReport,
  ],
});
