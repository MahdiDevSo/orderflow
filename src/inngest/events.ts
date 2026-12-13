import { eventType } from "inngest";
import { z } from "zod";

export const orderCreated = eventType("order/created", {
  schema: z.object({
    orderId: z.string().uuid(),
  }),
});

export const paymentApproved = eventType("payment/approved", {
  schema: z.object({
    orderId: z.string().uuid(),
  }),
});

export const paymentRequested = eventType("payment/requested", {
  schema: z.object({
    orderId: z.string().uuid(),
  }),
});

export const orderCompleted = eventType("order/completed", {
  schema: z.object({
    orderId: z.string().uuid(),
  }),
});
