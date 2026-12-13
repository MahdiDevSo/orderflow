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
import { orderRepository } from "@/features/orders/order.repository";
import { orderRecoveryService } from "@/features/orders/order-recovery.service";

import { AppError } from "@/lib/errors";

export const processOrder = inngest.createFunction(
  {
    id: "process-order",
    triggers: [orderCreated],

    retries: 3,

    concurrency: {
      limit: 5,
    },

    throttle: {
      limit: 10,
      period: "1m",
    },

    idempotency: "event.data.orderId",

    onFailure: async ({ event, error, step }) => {
      const { orderId } = event.data.event.data;

      console.error("Order processing failed", {
        orderId,
        error: error.message,
      });

      const result = await step.run("recover-order", async () => {
        return orderRecoveryService.recover(orderId);
      });

      if (result.status === "COMPLETED") {
        await step.sendEvent("publish-recovered-completion", {
          ...orderCompleted.create({ orderId }),
          id: `order-completed-${orderId}`,
        });
      }

      return result;
    },
  },

  async ({ event, step }) => {
    const { orderId } = event.data;

    const order = await step.run("load-order", async () => {
      const order = await orderRepository.findById(orderId);

      if (!order) {
        throw new NonRetriableError("Order not found");
      }

      return order;
    });

    if (
      order.status === "COMPLETED" ||
      order.status === "FAILED" ||
      order.status === "EXPIRED" ||
      order.status === "CANCELLED"
    ) {
      return {
        orderId,
        status: order.status,
      };
    }

    if (order.status === "PENDING") {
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
    }

    const payment = await step.run("prepare-payment", async () => {
      return paymentService.prepare(orderId);
    });


    await step.sendEvent("publish-payment-requested", {
      ...paymentRequested.create({ orderId }),
      id: `payment-requested-${orderId}`,
    });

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
      await step.sendEvent("publish-order-completed", {
        ...orderCompleted.create({ orderId }),
        id: `order-completed-${orderId}`,
      });
    }

    return result;
  },
);
