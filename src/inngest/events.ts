import { eventType } from "inngest";
import { z } from "zod";

export const orderCreated = eventType("order/created", {
  schema: z.object({
    orderId: z.string().uuid(),
  }),
});
