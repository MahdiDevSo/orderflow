import { z } from "zod";

export const orderItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(100),
});

export const createOrderSchema = z.object({
  customerEmail: z.string().email().max(255),
  items: z.array(orderItemSchema).min(1).max(20),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
