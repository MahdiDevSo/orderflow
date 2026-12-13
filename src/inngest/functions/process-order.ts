import { NonRetriableError } from "inngest";

import { inngest } from "../client";
import {
  orderCreated,
  paymentApproved,
  paymentRequested,
  orderCompleted,
} from "../events";

import { inventoryService } from "@/features/inventory/inventory.service";
import { paymentService } from "@/features/payments/payment.service";
import { AppError } from "@/lib/errors";

export const processOrder = inngest.createFunction(
  {
    id: "process-order",
    triggers: [orderCreated],
    retries: 2,
  },
  async ({ event, step }) => {
    const { orderId } = event.data;

    await step.run("reserve-inventory", async () => {
      try {
        return await inventoryService.reserveForOrder(orderId);
      } catch (error) {
        if (error instanceof AppError) {
          throw new NonRetriableError(error.message);
        }

        throw error;
      }
    });

    const payment = await step.run("prepare-payment", async () => {
      return paymentService.prepare(orderId);
    });

    await step.sendEvent(
      "publish-payment-requested",
      paymentRequested.create({ orderId }),
    );

    if (payment.status !== "APPROVED") {
      await step.waitForEvent("wait-for-payment", {
        event: paymentApproved,
        timeout: "2m",
        match: "data.orderId",
      });
    }

    const result = await step.run("resolve-order", async () => {
      return paymentService.resolveOrder(orderId);
    });

    if (result.status === "COMPLETED") {
      await step.sendEvent(
        "publish-order-completed",
        orderCompleted.create({ orderId }),
      );
    }

    return result;
  },
);
