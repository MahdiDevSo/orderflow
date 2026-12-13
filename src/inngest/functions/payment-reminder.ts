import { eq } from "drizzle-orm";

import { db } from "@/db";
import { orders, payments } from "@/db/schema";

import { inngest } from "../client";
import { paymentRequested } from "../events";

import { notificationService } from "@/features/notifications/notification.service";

export const paymentReminder = inngest.createFunction(
  {
    id: "payment-reminder",
    triggers: [paymentRequested],
    retries: 2,
    concurrency: {
      limit: 3,
    },
    idempotency: "event.data.orderId",
  },
  async ({ event, step }) => {
    const { orderId } = event.data;

    await step.sleep("wait-before-reminder", "30s");

    return step.run("create-payment-reminder", async () => {
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.id, orderId));

      const [payment] = await db
        .select()
        .from(payments)
        .where(eq(payments.orderId, orderId));

      if (
        order?.status !== "AWAITING_PAYMENT" ||
        payment?.status !== "PENDING"
      ) {
        return {
          orderId,
          status: "skipped",
        };
      }

      return notificationService.create({
        orderId,
        type: "PAYMENT_REMINDER",
        message: "Please complete your payment.",
      });
    });
  },
);
