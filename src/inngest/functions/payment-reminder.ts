import { eq } from "drizzle-orm";

import { db } from "@/db";
import { orders, payments } from "@/db/schema";

import { inngest } from "../client";
import { paymentRequested } from "../events";

export const paymentReminder = inngest.createFunction(
  {
    id: "payment-reminder",
    triggers: [paymentRequested],
    retries: 2,
  },
  async ({ event, step }) => {
    const { orderId } = event.data;

    await step.sleep("wait-before-reminder", "30s");

    const result = await step.run("check-payment-status", async () => {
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

      console.log(`Payment reminder for order ${orderId}`);

      return {
        orderId,
        status: "reminder-generated",
        message: "Please complete your payment",
      };
    });

    return result;
  },
);
