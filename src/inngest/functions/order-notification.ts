import { NonRetriableError } from "inngest";

import { inngest } from "../client";
import { orderCompleted } from "../events";

import { orderRepository } from "@/features/orders/order.repository";
import { notificationService } from "@/features/notifications/notification.service";

export const orderNotification = inngest.createFunction(
  {
    id: "order-notification",
    triggers: [orderCompleted],
    retries: 3,
    idempotency: "event.data.orderId",
  },
  async ({ event, step }) => {
    const { orderId } = event.data;

    const order = await step.run("fetch-order", async () => {
      const order = await orderRepository.findById(orderId);

      if (!order || order.status !== "COMPLETED") {
        throw new NonRetriableError("Completed order not found");
      }

      return order;
    });

    return step.run("create-confirmation", async () => {
      return notificationService.create({
        orderId,
        type: "ORDER_COMPLETED",
        message: `Your order of $${(order.totalCents / 100).toFixed(
          2,
        )} has been completed.`,
      });
    });
  },
);
